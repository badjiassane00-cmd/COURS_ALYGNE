import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import type { LiveService } from './live.service.js'
import type { DecideLiveRequestInput, GuestLiveInput, StartLiveInput } from './live.schema.js'

export function createLiveController(service: LiveService) {
  return {
    async start(request: Request, response: Response) {
      const { courseId } = request.validated?.params as { courseId: string }
      const input = request.validated?.body as StartLiveInput
      return sendSuccess(response, await service.start(courseId, request.auth!.userId, input), 201)
    },

    async currentForCourse(request: Request, response: Response) {
      const { courseId } = request.validated?.params as { courseId: string }
      return sendSuccess(response, await service.getCurrentForCourse(courseId))
    },

    async upcoming(_request: Request, response: Response) {
      return sendSuccess(response, await service.listUpcoming())
    },

    async show(request: Request, response: Response) {
      const { sessionId } = request.validated?.params as { sessionId: string }
      return sendSuccess(response, await service.get(sessionId))
    },

    async join(request: Request, response: Response) {
      const { sessionId } = request.validated?.params as { sessionId: string }
      const actor = request.auth!
      return sendSuccess(response, await service.join(sessionId, actor))
    },

    async joinPublic(request: Request, response: Response) {
      const { sessionId } = request.validated?.params as { sessionId: string }
      const { display_name } = request.validated?.body as GuestLiveInput
      return sendSuccess(response, await service.joinPublic(sessionId, display_name))
    },

    async requestPublicAccess(request: Request, response: Response) {
      const { sessionId } = request.validated?.params as { sessionId: string }
      const { display_name } = request.validated?.body as GuestLiveInput
      return sendSuccess(response, await service.requestPublicAccess(sessionId, display_name), 201)
    },

    async publicRequestStatus(request: Request, response: Response) {
      const { sessionId, requestId } = request.validated?.params as { sessionId: string; requestId: string }
      return sendSuccess(response, await service.getPublicRequestStatus(sessionId, requestId))
    },

    async cancelLearnerRequest(request: Request, response: Response) {
      const { sessionId } = request.validated?.params as { sessionId: string }
      return sendSuccess(response, await service.cancelLearnerRequest(sessionId, request.auth!.userId))
    },

    async cancelPublicRequest(request: Request, response: Response) {
      const { sessionId, requestId } = request.validated?.params as { sessionId: string; requestId: string }
      return sendSuccess(response, await service.cancelPublicRequest(sessionId, requestId))
    },

    async listRequests(request: Request, response: Response) {
      const { sessionId } = request.validated?.params as { sessionId: string }
      return sendSuccess(response, await service.listRequests(sessionId, request.auth!.userId))
    },

    async decideRequest(request: Request, response: Response) {
      const { sessionId, requestId } = request.validated?.params as { sessionId: string; requestId: string }
      const { status } = request.validated?.body as DecideLiveRequestInput
      return sendSuccess(response, await service.decideRequest(sessionId, requestId, request.auth!.userId, status))
    },

    async end(request: Request, response: Response) {
      const { sessionId } = request.validated?.params as { sessionId: string }
      return sendSuccess(response, await service.end(sessionId, request.auth!.userId))
    },

    async activateScheduled(request: Request, response: Response) {
      const { sessionId } = request.validated?.params as { sessionId: string }
      return sendSuccess(response, await service.activateScheduled(sessionId, request.auth!.userId))
    },
  }
}
