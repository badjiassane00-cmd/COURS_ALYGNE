import { z } from 'zod'

export const listCoursesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
})

export type ListCoursesQuery = z.infer<typeof listCoursesQuerySchema>

export const createCourseSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(10000).nullable().optional(),
  imgUrl: z.string().trim().max(255).nullable().optional(),
  category: z.string().trim().max(100).nullable().optional(),
  published: z.boolean().optional(),
})

export const updateCourseSchema = createCourseSchema
  .partial()
  .refine((input) => Object.keys(input).length > 0, {
    message: 'Au moins un champ doit être fourni.',
  })

export type CreateCourseInput = z.infer<typeof createCourseSchema>
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>

export const courseIdParamsSchema = z.object({ id: z.string().uuid() })

