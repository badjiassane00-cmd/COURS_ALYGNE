import type { Request, Response } from 'express'
import { sendSuccess } from '../../../shared/api-response.js'
import type { ILessonProgressService } from './lesson-progress.service.js'
import type { UpdateLessonProgressInput } from './lesson-progress.schema.js'

export function createLessonProgressController(service: ILessonProgressService) {
  return {
    async update(request: Request, response: Response) {
      const { enrollmentId, lessonId } = request.validated?.params as {
        enrollmentId: string
        lessonId: string
      }
      const { progress_percent } = request.validated?.body as UpdateLessonProgressInput
      return sendSuccess(
        response,
        await service.update(
          enrollmentId,
          lessonId,
          request.auth!.userId,
          request.auth!.role,
          progress_percent,
        ),
      )
    },
  }
}
