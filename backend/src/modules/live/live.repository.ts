import { Course } from '../courses/course.model.js'
import { Enrollment } from '../enrollments/enrollment.model.js'
import { User } from '../users/user.model.js'
import { LiveAccessRequest, LiveSession } from './live.model.js'

export interface CreateLiveSessionRecord {
  id: string
  courseId: string
  teacherId: string
  accessMode: LiveSession['accessMode']
  roomUrl: string
}

export interface ILiveRepository {
  findCourse(courseId: string): Promise<Course | null>
  findCurrentByCourse(courseId: string): Promise<LiveSession | null>
  findSession(sessionId: string): Promise<LiveSession | null>
  createSession(data: CreateLiveSessionRecord): Promise<LiveSession>
  updateSession(session: LiveSession, data: Pick<LiveSession, 'status' | 'endedAt'>): Promise<void>
  hasEnrollment(courseId: string, learnerId: string): Promise<boolean>
  findOrCreateLearnerRequest(sessionId: string, learnerId: string): Promise<LiveAccessRequest>
  createGuestRequest(sessionId: string, displayName: string): Promise<LiveAccessRequest>
  findGuestRequest(sessionId: string, requestId: string): Promise<LiveAccessRequest | null>
  listRequests(sessionId: string): Promise<LiveAccessRequest[]>
  findRequest(sessionId: string, requestId: string): Promise<LiveAccessRequest | null>
  updateRequest(request: LiveAccessRequest, status: LiveAccessRequest['status']): Promise<void>
}

export class LiveRepository implements ILiveRepository {
  findCourse(courseId: string): Promise<Course | null> {
    return Course.findByPk(courseId)
  }

  findCurrentByCourse(courseId: string): Promise<LiveSession | null> {
    return LiveSession.findOne({ where: { courseId, status: 'live' }, order: [['createdAt', 'DESC']] })
  }

  findSession(sessionId: string): Promise<LiveSession | null> {
    return LiveSession.findByPk(sessionId)
  }

  createSession(data: CreateLiveSessionRecord): Promise<LiveSession> {
    return LiveSession.create({ ...data, status: 'live' })
  }

  async updateSession(session: LiveSession, data: Pick<LiveSession, 'status' | 'endedAt'>): Promise<void> {
    await session.update(data)
  }

  async hasEnrollment(courseId: string, learnerId: string): Promise<boolean> {
    return Boolean(await Enrollment.findOne({ where: { courseId, learnerId } }))
  }

  async findOrCreateLearnerRequest(sessionId: string, learnerId: string): Promise<LiveAccessRequest> {
    const [request] = await LiveAccessRequest.findOrCreate({
      where: { sessionId, learnerId },
      defaults: { sessionId, learnerId, status: 'pending' },
    })
    return request
  }

  createGuestRequest(sessionId: string, displayName: string): Promise<LiveAccessRequest> {
    return LiveAccessRequest.create({
      sessionId,
      learnerId: null,
      guestName: displayName,
      status: 'pending',
    })
  }

  findGuestRequest(sessionId: string, requestId: string): Promise<LiveAccessRequest | null> {
    return LiveAccessRequest.findOne({ where: { id: requestId, sessionId, learnerId: null } })
  }

  listRequests(sessionId: string): Promise<LiveAccessRequest[]> {
    return LiveAccessRequest.findAll({
      where: { sessionId },
      include: [{ model: User, as: 'learner', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'ASC']],
    })
  }

  findRequest(sessionId: string, requestId: string): Promise<LiveAccessRequest | null> {
    return LiveAccessRequest.findOne({ where: { id: requestId, sessionId } })
  }

  async updateRequest(request: LiveAccessRequest, status: LiveAccessRequest['status']): Promise<void> {
    await request.update({ status, updatedAt: new Date() })
  }
}
