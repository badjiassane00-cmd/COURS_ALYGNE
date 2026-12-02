import { Router } from 'express'
import { logger } from '../../config/logger.js'
import { authenticate, authorize, requireVerifiedEmail } from '../../middlewares/authenticate.js'
import { validateBody, validateParams } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { createLiveController } from './live.controller.js'
import { LiveRepository } from './live.repository.js'
import { LiveKitProvider } from './live.provider.js'
import { LiveService } from './live.service.js'
import {
  courseParamsSchema,
  decideLiveRequestSchema,
  guestLiveSchema,
  publicRequestParamsSchema,
  sessionParamsSchema,
  startLiveSchema,
} from './live.schema.js'

const liveService = new LiveService(new LiveRepository(), new LiveKitProvider(), logger)
const liveController = createLiveController(liveService)

export const liveRouter = Router()

liveRouter.post(
  '/courses/:courseId/live',
  authenticate,
  requireVerifiedEmail,
  authorize('teacher'),
  validateParams(courseParamsSchema),
  validateBody(startLiveSchema),
  asyncHandler(liveController.start),
)

liveRouter.get(
  '/upcoming',
  asyncHandler(liveController.upcoming),
)

liveRouter.get(
  '/courses/:courseId/live',
  validateParams(courseParamsSchema),
  asyncHandler(liveController.currentForCourse),
)

liveRouter.get(
  '/:sessionId',
  validateParams(sessionParamsSchema),
  asyncHandler(liveController.show),
)

liveRouter.post(
  '/:sessionId/join',
  authenticate,
  requireVerifiedEmail,
  validateParams(sessionParamsSchema),
  asyncHandler(liveController.join),
)

liveRouter.post(
  '/:sessionId/public-token',
  validateParams(sessionParamsSchema),
  validateBody(guestLiveSchema),
  asyncHandler(liveController.joinPublic),
)

liveRouter.post(
  '/:sessionId/public-requests',
  validateParams(sessionParamsSchema),
  validateBody(guestLiveSchema),
  asyncHandler(liveController.requestPublicAccess),
)

liveRouter.get(
  '/:sessionId/public-requests/:requestId',
  validateParams(publicRequestParamsSchema),
  asyncHandler(liveController.publicRequestStatus),
)

liveRouter.delete(
  '/:sessionId/public-requests/:requestId',
  validateParams(publicRequestParamsSchema),
  asyncHandler(liveController.cancelPublicRequest),
)

liveRouter.delete(
  '/:sessionId/my-request',
  authenticate,
  requireVerifiedEmail,
  authorize('learner'),
  validateParams(sessionParamsSchema),
  asyncHandler(liveController.cancelLearnerRequest),
)

liveRouter.get(
  '/:sessionId/requests',
  authenticate,
  requireVerifiedEmail,
  authorize('teacher'),
  validateParams(sessionParamsSchema),
  asyncHandler(liveController.listRequests),
)

liveRouter.patch(
  '/:sessionId/requests/:requestId',
  authenticate,
  requireVerifiedEmail,
  authorize('teacher'),
  validateParams(publicRequestParamsSchema),
  validateBody(decideLiveRequestSchema),
  asyncHandler(liveController.decideRequest),
)

liveRouter.post(
  '/:sessionId/start',
  authenticate,
  requireVerifiedEmail,
  authorize('teacher'),
  validateParams(sessionParamsSchema),
  asyncHandler(liveController.activateScheduled),
)

liveRouter.post(
  '/:sessionId/end',
  authenticate,
  requireVerifiedEmail,
  authorize('teacher'),
  validateParams(sessionParamsSchema),
  asyncHandler(liveController.end),
)
