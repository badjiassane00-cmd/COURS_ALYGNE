import { beforeEach, describe, expect, it } from 'vitest'
import {
  InMemoryCourseModuleRepository,
  InMemoryCourseRepository,
  InMemoryLessonRepository,
} from '../../../tests/fakes/course-content-fakes.js'
import {
  InMemoryEnrollmentRepository,
  InMemoryLessonProgressRepository,
} from '../../../tests/fakes/enrollment-fakes.js'
import { LessonProgressService } from './lesson-progress.service.js'

describe('LessonProgressService', () => {
  let courses: InMemoryCourseRepository
  let modules: InMemoryCourseModuleRepository
  let lessons: InMemoryLessonRepository
  let enrollments: InMemoryEnrollmentRepository
  let progress: InMemoryLessonProgressRepository
  let service: LessonProgressService

  beforeEach(() => {
    courses = new InMemoryCourseRepository()
    modules = new InMemoryCourseModuleRepository()
    lessons = new InMemoryLessonRepository()
    enrollments = new InMemoryEnrollmentRepository()
    progress = new InMemoryLessonProgressRepository()
    service = new LessonProgressService(enrollments, lessons, modules, progress)
  })

  it('met à jour de façon répétable la progression d’une leçon de l’inscription', async () => {
    const course = await courses.create({
      title: 'Cours',
      description: null,
      createdBy: 'teacher-1',
    })
    const courseModule = await modules.create({
      courseId: course.id,
      title: 'Module',
      description: null,
      position: 0,
    })
    const lesson = await lessons.create({
      moduleId: courseModule.id,
      title: 'Leçon',
      content: null,
      position: 0,
    })
    const enrollment = await enrollments.create({
      courseId: course.id,
      learnerId: 'learner-1',
    })

    await service.update(enrollment.id, lesson.id, 'learner-1', 'learner', 35)
    const result = await service.update(enrollment.id, lesson.id, 'learner-1', 'learner', 80)

    expect(result.progressPercent).toBe(80)
    expect(progress.records).toHaveLength(1)
  })

  it('refuse la progression d’une autre inscription ou d’une leçon hors du cours', async () => {
    const course = await courses.create({
      title: 'Cours',
      description: null,
      createdBy: 'teacher-1',
    })
    const otherCourse = await courses.create({
      title: 'Autre cours',
      description: null,
      createdBy: 'teacher-1',
    })
    const courseModule = await modules.create({
      courseId: otherCourse.id,
      title: 'Module',
      description: null,
      position: 0,
    })
    const lesson = await lessons.create({
      moduleId: courseModule.id,
      title: 'Leçon',
      content: null,
      position: 0,
    })
    const enrollment = await enrollments.create({
      courseId: course.id,
      learnerId: 'learner-1',
    })

    await expect(
      service.update(enrollment.id, lesson.id, 'learner-2', 'learner', 20),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      service.update(enrollment.id, lesson.id, 'learner-1', 'learner', 20),
    ).rejects.toMatchObject({ status: 404 })
    expect(progress.records).toHaveLength(0)
  })
})
