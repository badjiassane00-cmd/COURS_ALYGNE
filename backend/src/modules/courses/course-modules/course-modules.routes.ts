import { Router } from 'express'
import {
  authenticate,
  authorize,
  requireVerifiedEmail,
} from '../../../middlewares/authenticate.js'
import { validateBody, validateParams } from '../../../middlewares/validate.js'
import { asyncHandler } from '../../../shared/async-handler.js'
import { CourseRepository } from '../course.repository.js'
import { CourseModuleRepository } from './course-module.repository.js'
import { createCourseModuleController } from './course-module.controller.js'
import { CourseModuleService } from './course-module.service.js'
import {
  courseIdParamsSchema,
  courseModuleIdParamsSchema,
  createCourseModuleSchema,
} from './course-module.schema.js'
import { lessonRouter } from '../lessons/lesson.routes.js'

export const courseModulesRouter = Router({ mergeParams: true })

const courseModuleController = createCourseModuleController(
  new CourseModuleService(new CourseRepository(), new CourseModuleRepository()),
)

courseModulesRouter.use('/modules/:moduleId/lessons', lessonRouter)

courseModulesRouter.post(
  '/:courseId/modules',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseIdParamsSchema),
  validateBody(createCourseModuleSchema),
  asyncHandler(courseModuleController.create),
)

courseModulesRouter.delete(
  '/modules/:moduleId',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseModuleIdParamsSchema),
  asyncHandler(courseModuleController.delete),
)


