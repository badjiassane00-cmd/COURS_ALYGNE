import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import type { IEnrollmentService } from './enrollment.service.js'
import type { LearnerIdInput } from './enrollment.schema.js'

export function createEnrollmentController(service: IEnrollmentService) {
  return {
    async selfEnroll(request: Request, response: Response) {
      const { courseId } = request.validated?.params as { courseId: string }
      return sendSuccess(
        response,
        await service.selfEnroll(courseId, request.auth!.userId, request.auth!.role),
        201,
      )
    },

    async enrollLearner(request: Request, response: Response) {
      const { courseId } = request.validated?.params as { courseId: string }
      const { learner_id } = request.validated?.body as LearnerIdInput
      return sendSuccess(
        response,
        await service.enrollLearner(
          courseId,
          learner_id,
          request.auth!.userId,
          request.auth!.role,
        ),
        201,
      )
    },

    async listByCourse(request: Request, response: Response) {
      const { courseId } = request.validated?.params as { courseId: string }
      return sendSuccess(
        response,
        await service.listByCourse(courseId, request.auth!.userId, request.auth!.role),
      )
    },

    async listMine(request: Request, response: Response) {
      return sendSuccess(
        response,
        await service.listMine(request.auth!.userId, request.auth!.role),
      )
    },
  }
}
