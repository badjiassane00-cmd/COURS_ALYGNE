import type { Request, Response } from 'express'
import { sendSuccess } from '../../../shared/api-response.js'
import type { ILessonService } from './lesson.service.js'
import type { CreateLessonInput } from './lesson.schema.js'

export function createLessonController(service: ILessonService) {
  return {
    async create(request: Request, response: Response) {
      const { moduleId } = request.validated?.params as { moduleId: string }
      const input = request.validated?.body as CreateLessonInput
      return sendSuccess(
        response,
        await service.create(moduleId, input, request.auth!.userId, request.auth!.role),
        201,
      )
    },
  }
}
