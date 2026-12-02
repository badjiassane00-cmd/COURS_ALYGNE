import type { Request, Response } from 'express'
import { sendSuccess } from '../../../shared/api-response.js'
import type { ICourseModuleService } from './course-module.service.js'
import type { CreateCourseModuleInput } from './course-module.schema.js'

export function createCourseModuleController(service: ICourseModuleService) {
  return {
    async create(request: Request, response: Response) {
      const { courseId } = request.validated?.params as { courseId: string }
      const input = request.validated?.body as CreateCourseModuleInput
      return sendSuccess(
        response,
        await service.create(courseId, input, request.auth!.userId, request.auth!.role),
        201,
      )
    },
    async delete(request: Request, response: Response) {
      const { moduleId } = request.validated?.params as { moduleId: string }
      await service.delete(moduleId, request.auth!.userId, request.auth!.role)
      return sendSuccess(response, { id: moduleId, deleted: true })
    },
  }
}
