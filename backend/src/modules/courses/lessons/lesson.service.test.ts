import { beforeEach, describe, expect, it } from 'vitest'
import {
  InMemoryCourseModuleRepository,
  InMemoryCourseRepository,
  InMemoryLessonRepository,
} from '../../../tests/fakes/course-content-fakes.js'
import { LessonService } from './lesson.service.js'

describe('LessonService', () => {
  let courses: InMemoryCourseRepository
  let modules: InMemoryCourseModuleRepository
  let lessons: InMemoryLessonRepository
  let service: LessonService

  beforeEach(() => {
    courses = new InMemoryCourseRepository()
    modules = new InMemoryCourseModuleRepository()
    lessons = new InMemoryLessonRepository()
    service = new LessonService(courses, modules, lessons)
  })

  it('ajoute une leçon au module et choisit la position suivante', async () => {
    const course = await courses.create({
      title: 'Cours de démonstration',
      description: null,
      createdBy: 'teacher-1',
    })
    const courseModule = await modules.create({
      courseId: course.id,
      title: 'Module de démonstration',
      description: null,
      position: 0,
    })
    await lessons.create({
      moduleId: courseModule.id,
      title: 'Leçon existante',
      content: null,
      position: 0,
    })

    const result = await service.create(
      courseModule.id,
      { title: 'Nouvelle leçon', content: 'Contenu' },
      'teacher-1',
      'teacher',
    )

    expect(result).toMatchObject({
      moduleId: courseModule.id,
      title: 'Nouvelle leçon',
      content: 'Contenu',
      position: 1,
    })
  })

  it('refuse la création par un professeur qui ne possède pas le cours', async () => {
    const course = await courses.create({
      title: 'Cours de démonstration',
      description: null,
      createdBy: 'teacher-1',
    })
    const courseModule = await modules.create({
      courseId: course.id,
      title: 'Module de démonstration',
      description: null,
      position: 0,
    })

    await expect(
      service.create(courseModule.id, { title: 'Leçon interdite' }, 'teacher-2', 'teacher'),
    ).rejects.toMatchObject({ status: 403 })
    expect(lessons.records).toHaveLength(0)
  })

  it('renvoie une erreur si le module n’existe pas', async () => {
    await expect(
      service.create('missing-module', { title: 'Leçon' }, 'teacher-1', 'teacher'),
    ).rejects.toMatchObject({ status: 404 })
  })
})
