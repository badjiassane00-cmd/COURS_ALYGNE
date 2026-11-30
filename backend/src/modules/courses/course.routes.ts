import { Router } from 'express'
import { authenticate, authorize, requireVerifiedEmail } from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { createCourseController } from './course.controller.js'
import { CourseRepository } from './course.repository.js'
import { CourseService } from './course.service.js'
import {
  courseIdParamsSchema,
  createCourseSchema,
  listCoursesQuerySchema,
  updateCourseSchema,
} from './course.schema.js'
import { createEnrollmentController } from '../enrollments/enrollment.controller.js'
import { EnrollmentRepository } from '../enrollments/enrollment.repository.js'
import { EnrollmentService } from '../enrollments/enrollment.service.js'
import {
  courseIdParamsSchema as enrollmentCourseIdParamsSchema,
  learnerIdInputSchema,
} from '../enrollments/enrollment.schema.js'
import { UserRepository } from '../users/user.repository.js'

import { courseModulesRouter } from './course-modules/course-modules.routes.js'

export const courseRouter = Router()
const courseRepository = new CourseRepository()
const enrollmentRepository = new EnrollmentRepository()
const courseController = createCourseController(new CourseService(courseRepository))
const enrollmentController = createEnrollmentController(
  new EnrollmentService(courseRepository, new UserRepository(), enrollmentRepository),
)

courseRouter.get(
  '/',
  validateQuery(listCoursesQuerySchema),
  asyncHandler(courseController.index),
)
courseRouter.get(
  '/mine',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  asyncHandler(courseController.listManaged),
)
courseRouter.get(
  '/:id',
  validateParams(courseIdParamsSchema),
  asyncHandler(courseController.show),
)
courseRouter.post(
  '/:id/publish',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseIdParamsSchema),
  asyncHandler(courseController.publish),
)

courseRouter.post(
  '/:courseId/enroll',
  authenticate,
  requireVerifiedEmail,
  authorize('learner'),
  validateParams(enrollmentCourseIdParamsSchema),
  asyncHandler(enrollmentController.selfEnroll),
)
courseRouter.get(
  '/:courseId/enrollments',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(enrollmentCourseIdParamsSchema),
  asyncHandler(enrollmentController.listByCourse),
)
courseRouter.post(
  '/:courseId/enrollments',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(enrollmentCourseIdParamsSchema),
  validateBody(learnerIdInputSchema),
  asyncHandler(enrollmentController.enrollLearner),
)
// The child router owns /:courseId/modules and /modules/:moduleId/lessons.
// Mount it at the course root so both endpoint shapes receive their real params.
courseRouter.use('/', courseModulesRouter)





courseRouter.patch(
  '/:id',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseIdParamsSchema),
  validateBody(updateCourseSchema),
  asyncHandler(courseController.update),
)
courseRouter.delete(
  '/:id',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseIdParamsSchema),
  asyncHandler(courseController.delete),
)
courseRouter.post(
  '/',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateBody(createCourseSchema),
  asyncHandler(courseController.create),
)
