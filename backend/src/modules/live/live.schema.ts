import { z } from 'zod'

export const courseParamsSchema = z.object({ courseId: z.string().uuid() })
export const sessionParamsSchema = z.object({ sessionId: z.string().uuid() })
export const publicRequestParamsSchema = z.object({
  sessionId: z.string().uuid(),
  requestId: z.string().uuid(),
})

export const startLiveSchema = z.object({
  access_mode: z.enum(['enrolled', 'public', 'waiting_room']),
  scheduled_at: z.string().datetime().refine((value) => new Date(value).getTime() > Date.now(), {
    message: 'La date du direct doit être dans le futur.',
  }).optional(),
})
export const decideLiveRequestSchema = z.object({
  status: z.enum(['accepted', 'rejected']),
})
export const guestLiveSchema = z.object({
  display_name: z.string().trim().min(1).max(80),
})

export type StartLiveInput = z.infer<typeof startLiveSchema>
export type DecideLiveRequestInput = z.infer<typeof decideLiveRequestSchema>
export type GuestLiveInput = z.infer<typeof guestLiveSchema>
