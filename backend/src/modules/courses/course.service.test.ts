import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryCourseRepository } from '../../tests/fakes/course-content-fakes.js'
import { CourseService } from './course.service.js'

describe('CourseService public listing', () => {
  let courses: InMemoryCourseRepository
  let service: CourseService

  beforeEach(() => {
    courses = new InMemoryCourseRepository()
    service = new CourseService(courses)
  })

  it('returns two courses per page and reports pagination metadata', async () => {
    for (const title of ['Cours A', 'Cours B', 'Cours C']) {
      await courses.create({ title, description: null, createdBy: 'teacher-id' })
    }

    const firstPage = await service.list(1)
    const secondPage = await service.list(2)

    expect(firstPage.courses).toHaveLength(2)
    expect(firstPage.pagination).toEqual({
      page: 1,
      per_page: 2,
      total: 3,
      total_pages: 2,
    })
    expect(secondPage.courses).toHaveLength(1)
    expect(secondPage.pagination.page).toBe(2)
  })

  it('saves the image URL when creating a course', async () => {
    const course = await service.create(
      {
        title: 'Cours illustré',
        imgUrl: '/images/courses/developpement-web.svg',
      },
      'teacher-id',
    )

    expect(course.imgUrl).toBe('/images/courses/developpement-web.svg')
  })
})
