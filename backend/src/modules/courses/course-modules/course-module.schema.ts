import { z } from 'zod'

export const createCourseModuleSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(10000).nullable().optional(),
  position: z.number().int().min(0).optional(),
})

export type CreateCourseModuleInput = z.infer<typeof createCourseModuleSchema>

export const courseModuleIdParamsSchema = z.object({ moduleId: z.string().uuid() })

export const courseIdParamsSchema = z.object({
  courseId: z.string().uuid(),
})