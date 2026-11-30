import { z } from 'zod'

export const courseIdParamsSchema = z.object({ courseId: z.string().uuid() })
export const learnerIdInputSchema = z.object({ learner_id: z.string().uuid() })
export const enrollmentIdParamsSchema = z.object({ enrollmentId: z.string().uuid() })

export type LearnerIdInput = z.infer<typeof learnerIdInputSchema>
