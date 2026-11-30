import { Router } from 'express'
import { authenticate, authorize, requireVerifiedEmail } from '../../../middlewares/authenticate.js'
import { validateBody, validateParams } from '../../../middlewares/validate.js'
import { asyncHandler } from '../../../shared/async-handler.js'
import { CourseRepository } from '../course.repository.js'
import { CourseModuleRepository } from '../course-modules/course-module.repository.js'
import { LessonRepository } from './lesson.repository.js'
import { createLessonController } from './lesson.controller.js'
import { LessonService } from './lesson.service.js'
import { createLessonSchema } from './lesson.schema.js'
import { courseModuleIdParamsSchema } from '../course-modules/course-module.schema.js'

export const lessonRouter = Router({ mergeParams: true })

const lessonController = createLessonController(
  new LessonService(
    new CourseRepository(),
    new CourseModuleRepository(),
    new LessonRepository(),
  ),
)


lessonRouter.post(
  '/',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseModuleIdParamsSchema),
  validateBody(createLessonSchema),
  asyncHandler(lessonController.create),
)