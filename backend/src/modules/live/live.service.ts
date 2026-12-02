import { randomUUID } from 'node:crypto'
import type { UserRole } from '../users/user.model.js'
import { BadRequestError, ForbiddenError, NotFoundError } from '../../shared/errors.js'
import type { LiveSession } from './live.model.js'
import type { ILiveRepository } from './live.repository.js'
import type { ILiveProvider } from './live.provider.js'
import type { StartLiveInput } from './live.schema.js'

export interface LiveActor {
  userId: string
  name: string
  email: string
  role: UserRole
}

export interface ILiveLogger {
  error(fields: Record<string, unknown>, message: string): void
}

export class LiveService {
  constructor(
    private readonly lives: ILiveRepository,
    private readonly provider: ILiveProvider,
    private readonly logger: ILiveLogger,
  ) {}

  async start(courseId: string, actorId: string, input: StartLiveInput) {
    const course = await this.lives.findCourse(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    if (course.createdBy !== actorId) {
      throw new ForbiddenError('Seul le professeur du cours peut démarrer un live.')
    }
    const scheduledAt = input.scheduled_at ? new Date(input.scheduled_at) : null
    if (await this.lives.findCurrentByCourse(course.id)) {
      throw new BadRequestError('Un live est déjà en cours pour ce cours.')
    }

    const sessionId = randomUUID()
    if (scheduledAt) {
      const live = await this.lives.createSession({
        id: sessionId,
        courseId: course.id,
        teacherId: actorId,
        accessMode: input.access_mode,
        roomUrl: null,
        scheduledAt,
        status: 'scheduled',
      })
      return this.sessionSummary(live)
    }

    const roomUrl = await this.provider.createRoom(sessionId)
    try {
      const live = await this.lives.createSession({
        id: sessionId,
        courseId: course.id,
        teacherId: actorId,
        accessMode: input.access_mode,
        roomUrl,
        scheduledAt: null,
        status: 'live',
      })
      return this.sessionSummary(live)
    } catch (error) {
      try {
        await this.provider.deleteRoom(roomUrl, sessionId)
      } catch (cleanupError) {
        this.logger.error({ error: cleanupError, liveSessionId: sessionId }, 'Impossible de nettoyer une salle LiveKit orpheline.')
      }
      throw error
    }
  }

  async getCurrentForCourse(courseId: string) {
    const live = await this.lives.findCurrentByCourse(courseId)
      ?? await this.lives.findUpcomingByCourse(courseId)
    return live ? this.sessionSummary(live) : null
  }

  async listUpcoming() {
    return (await this.lives.listUpcoming()).map((live) => this.sessionSummary(live))
  }

  async get(sessionId: string) {
    return this.sessionSummary(await this.requireSession(sessionId))
  }

  async activateScheduled(sessionId: string, actorId: string) {
    const live = await this.requireSession(sessionId)
    this.assertTeacherOwner(live, actorId)
    if (live.status !== 'scheduled') throw new BadRequestError('Ce direct n’est pas programmé ou a déjà commencé.')
    if (await this.lives.findCurrentByCourse(live.courseId)) {
      throw new BadRequestError('Un live est déjà en cours pour ce cours.')
    }

    const roomUrl = await this.provider.createRoom(live.id)
    try {
      await this.lives.updateSession(live, { status: 'live', roomUrl })
      return this.sessionSummary(live)
    } catch (error) {
      try {
        await this.provider.deleteRoom(roomUrl, live.id)
      } catch (cleanupError) {
        this.logger.error({ error: cleanupError, liveSessionId: live.id }, 'Impossible de nettoyer une salle LiveKit orpheline.')
      }
      throw error
    }
  }

  async join(sessionId: string, actor: LiveActor) {
    const live = await this.requireActiveSession(sessionId)
    if (actor.role === 'teacher' && live.teacherId === actor.userId) {
      return this.allowed(live, actor.userId, actor.name)
    }
    if (actor.role !== 'learner') {
      throw new ForbiddenError('Seul le professeur du cours ou un apprenant autorisé peut rejoindre ce live.')
    }

    if (live.accessMode === 'enrolled' && !(await this.lives.hasEnrollment(live.courseId, actor.userId))) {
      throw new ForbiddenError('Ce live est réservé aux apprenants inscrits au cours.')
    }

    if (live.accessMode === 'waiting_room') {
      const request = await this.lives.findOrCreateLearnerRequest(live.id, actor.userId)
      if (request.status !== 'accepted') {
        return { status: request.status === 'rejected' ? 'rejected' : 'waiting' as const }
      }
    }
    return this.allowed(live, actor.userId, actor.name)
  }

  async joinPublic(sessionId: string, displayName: string) {
    const live = await this.requireActiveSession(sessionId)
    if (live.accessMode !== 'public') {
      throw new ForbiddenError('Ce live n’est pas accessible par lien public direct.')
    }
    return this.allowed(live, `guest-${randomUUID()}`, displayName)
  }

  async requestPublicAccess(sessionId: string, displayName: string) {
    const live = await this.requireActiveSession(sessionId)
    if (live.accessMode !== 'waiting_room') {
      throw new ForbiddenError('Ce live ne prend pas de demandes publiques avec salle d’attente.')
    }
    const request = await this.lives.createGuestRequest(live.id, displayName)
    return { status: 'waiting' as const, request_id: request.id }
  }

  async getPublicRequestStatus(sessionId: string, requestId: string) {
    const request = await this.lives.findGuestRequest(sessionId, requestId)
    if (!request) throw new NotFoundError('Demande d’accès introuvable.')
    if (request.status !== 'accepted') return { status: request.status }

    const live = await this.requireActiveSession(sessionId)
    if (live.accessMode !== 'waiting_room') throw new NotFoundError('Ce live est terminé.')
    return this.allowed(live, `guest-${request.id}`, request.guestName ?? 'Invité')
  }

  async cancelLearnerRequest(sessionId: string, learnerId: string) {
    const live = await this.requireActiveSession(sessionId)
    if (live.accessMode !== 'waiting_room') throw new ForbiddenError('Ce live n’utilise pas de salle d’attente.')
    const request = await this.lives.findLearnerRequest(sessionId, learnerId)
    if (request) await this.lives.deleteRequest(request)
    return { status: 'cancelled' as const }
  }

  async cancelPublicRequest(sessionId: string, requestId: string) {
    const request = await this.lives.findGuestRequest(sessionId, requestId)
    if (!request) throw new NotFoundError('Demande d’accès introuvable ou déjà annulée.')
    const live = await this.requireActiveSession(sessionId)
    if (live.accessMode !== 'waiting_room') throw new ForbiddenError('Ce live n’utilise pas de salle d’attente.')
    await this.lives.deleteRequest(request)
    return { status: 'cancelled' as const }
  }

  async listRequests(sessionId: string, actorId: string) {
    const live = await this.requireSession(sessionId)
    this.assertTeacherOwner(live, actorId)
    return this.lives.listRequests(live.id)
  }

  async decideRequest(sessionId: string, requestId: string, actorId: string, status: 'accepted' | 'rejected') {
    const live = await this.requireSession(sessionId)
    this.assertTeacherOwner(live, actorId)
    const request = await this.lives.findRequest(live.id, requestId)
    if (!request) throw new NotFoundError('Demande introuvable.')
    await this.lives.updateRequest(request, status)
    return request
  }

  async end(sessionId: string, actorId: string) {
    const live = await this.requireSession(sessionId)
    this.assertTeacherOwner(live, actorId)
    if (live.status === 'ended') throw new BadRequestError('Ce live est déjà terminé.')
    if (live.status === 'live' && live.roomUrl) await this.provider.deleteRoom(live.roomUrl, live.id)
    await this.lives.updateSession(live, { status: 'ended', endedAt: new Date() })
    return { status: 'ended' as const }
  }

  private async allowed(live: LiveSession, identity: string, name: string) {
    return {
      status: 'allowed' as const,
      server_url: live.roomUrl,
      participant_token: await this.provider.createParticipantToken(live.id, identity, name),
    }
  }

  private async requireSession(sessionId: string) {
    const live = await this.lives.findSession(sessionId)
    if (!live) throw new NotFoundError('Live introuvable.')
    return live
  }

  private async requireActiveSession(sessionId: string) {
    const live = await this.requireSession(sessionId)
    if (live.status === 'scheduled') throw new BadRequestError('Ce direct est programmé mais n’a pas encore commencé.')
    if (live.status !== 'live') throw new NotFoundError('Ce live est terminé ou introuvable.')
    return live
  }

  private assertTeacherOwner(live: LiveSession, actorId: string) {
    if (live.teacherId !== actorId) throw new ForbiddenError('Seul le professeur peut gérer ce live.')
  }

  private sessionSummary(live: LiveSession) {
    return {
      id: live.id,
      course_id: live.courseId,
      teacher_id: live.teacherId,
      access_mode: live.accessMode,
      status: live.status,
      scheduled_at: live.scheduledAt,
    }
  }
}
