import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import type { ICourseService } from './course.service.js'
import type {
  CreateCourseInput,
  ListCoursesQuery,
  UpdateCourseInput,
} from './course.schema.js'

export function createCourseController(service: ICourseService) {
  return {
    async index(request: Request, response: Response) {
      const { page } = request.validated?.query as ListCoursesQuery
      const result = await service.list(page)
      return sendSuccess(response, result.courses, 200, result.pagination)
    },

    async show(request: Request, response: Response) {
      const { id } = request.validated?.params as { id: string }
      return sendSuccess(response, await service.showPublic(id))
    },

    async listManaged(request: Request, response: Response) {
      return sendSuccess(
        response,
        await service.listManaged(request.auth!.userId, request.auth!.role),
      )
    },

    async create(request: Request, response: Response) {
      const input = request.validated?.body as CreateCourseInput
      return sendSuccess(response, await service.create(input, request.auth!.userId), 201)
    },

    async update(request: Request, response: Response) {
      const { id } = request.validated?.params as { id: string }
      const input = request.validated?.body as UpdateCourseInput
      return sendSuccess(
        response,
        await service.update(id, input, request.auth!.userId, request.auth!.role),
      )
    },

    async publish(request: Request, response: Response) {
      const { id } = request.validated?.params as { id: string }
      return sendSuccess(
        response,
        await service.publish(id, request.auth!.userId, request.auth!.role),
      )
    },

    async delete(request: Request, response: Response) {
      const { id } = request.validated?.params as { id: string }
      await service.delete(id, request.auth!.userId, request.auth!.role)
      return sendSuccess(response, { id, deleted: true })
    },
  }
}