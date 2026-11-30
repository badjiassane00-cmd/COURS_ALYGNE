import { Router } from 'express'
import { authenticate, authorize, requireVerifiedEmail } from '../../middlewares/authenticate.js'
import { validateBody, validateParams } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { EnrollmentRepository } from './enrollment.repository.js'
import { EnrollmentService } from './enrollment.service.js'
import { createEnrollmentController } from './enrollment.controller.js'
import { enrollmentIdParamsSchema } from './enrollment.schema.js'
import { CourseRepository } from '../courses/course.repository.js'
import { CourseModuleRepository } from '../courses/course-modules/course-module.repository.js'
import { LessonRepository } from '../courses/lessons/lesson.repository.js'
import { LessonProgressRepository } from './progress/lesson-progress.repository.js'
import { LessonProgressService } from './progress/lesson-progress.service.js'
import { createLessonProgressController } from './progress/lesson-progress.controller.js'
import {
  lessonProgressParamsSchema,
  updateLessonProgressSchema,
} from './progress/lesson-progress.schema.js'
import { UserRepository } from '../users/user.repository.js'

export const enrollmentRouter = Router()
const enrollmentRepository = new EnrollmentRepository()
const courseRepository = new CourseRepository()
const moduleRepository = new CourseModuleRepository()
const lessonRepository = new LessonRepository()
const enrollmentController = createEnrollmentController(
  new EnrollmentService(courseRepository, new UserRepository(), enrollmentRepository),
)
const progressController = createLessonProgressController(
  new LessonProgressService(
    enrollmentRepository,
    lessonRepository,
    moduleRepository,
    new LessonProgressRepository(),
  ),
)

enrollmentRouter.get(
  '/me',
  authenticate,
  requireVerifiedEmail,
  authorize('learner'),
  asyncHandler(enrollmentController.listMine),
)
enrollmentRouter.put(
  '/:enrollmentId/lessons/:lessonId/progress',
  authenticate,
  requireVerifiedEmail,
  authorize('learner'),
  validateParams(lessonProgressParamsSchema),
  validateBody(updateLessonProgressSchema),
  asyncHandler(progressController.update),
)
