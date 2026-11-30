import { z } from 'zod'

export const createLessonSchema = z.object({
  title: z.string().trim().min(2).max(160),
  content: z.string().trim().max(50000).nullable().optional(),
  position: z.number().int().min(0).optional(),
})

export type CreateLessonInput = z.infer<typeof createLessonSchema>
