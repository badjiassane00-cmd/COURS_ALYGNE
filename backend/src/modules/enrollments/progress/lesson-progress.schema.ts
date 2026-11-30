import { z } from 'zod'

export const lessonProgressParamsSchema = z.object({
  enrollmentId: z.string().uuid(),
  lessonId: z.string().uuid(),
})

export const updateLessonProgressSchema = z.object({
  progress_percent: z.number().int().min(0).max(100),
})

export type UpdateLessonProgressInput = z.infer<typeof updateLessonProgressSchema>
