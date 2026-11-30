import { beforeEach, describe, expect, it } from 'vitest'
import {
  InMemoryCourseModuleRepository,
  InMemoryCourseRepository,
} from '../../../tests/fakes/course-content-fakes.js'
import { CourseModuleService } from './course-module.service.js'

describe('CourseModuleService', () => {
  let courses: InMemoryCourseRepository
  let modules: InMemoryCourseModuleRepository
  let service: CourseModuleService

  beforeEach(() => {
    courses = new InMemoryCourseRepository()
    modules = new InMemoryCourseModuleRepository()
    service = new CourseModuleService(courses, modules)
  })

  it('crée un module dans le cours et choisit la position suivante', async () => {
    const course = await courses.create({
      title: 'Cours de démonstration',
      description: null,
      createdBy: 'teacher-1',
    })
    await modules.create({
      courseId: course.id,
      title: 'Module existant',
      description: null,
      position: 0,
    })

    const result = await service.create(
      course.id,
      { title: 'Nouveau module' },
      'teacher-1',
      'teacher',
    )

    expect(result).toMatchObject({
      courseId: course.id,
      title: 'Nouveau module',
      description: null,
      position: 1,
    })
  })

  it('refuse la création par un professeur qui ne possède pas le cours', async () => {
    const course = await courses.create({
      title: 'Cours de démonstration',
      description: null,
      createdBy: 'teacher-1',
    })

    await expect(
      service.create(course.id, { title: 'Module interdit' }, 'teacher-2', 'teacher'),
    ).rejects.toMatchObject({ status: 403 })
    expect(modules.records).toHaveLength(0)
  })

  it('renvoie une erreur si le cours n’existe pas', async () => {
    await expect(
      service.create('missing-course', { title: 'Module' }, 'teacher-1', 'teacher'),
    ).rejects.toMatchObject({ status: 404 })
  })
})
