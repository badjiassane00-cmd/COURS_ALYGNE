import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryCourseRepository } from '../../tests/fakes/course-content-fakes.js'
import { InMemoryUserRepository } from '../../tests/fakes/auth-fakes.js'
import { InMemoryEnrollmentRepository } from '../../tests/fakes/enrollment-fakes.js'
import { EnrollmentService } from './enrollment.service.js'

describe('EnrollmentService', () => {
  let courses: InMemoryCourseRepository
  let users: InMemoryUserRepository
  let enrollments: InMemoryEnrollmentRepository
  let service: EnrollmentService

  beforeEach(() => {
    courses = new InMemoryCourseRepository()
    users = new InMemoryUserRepository()
    enrollments = new InMemoryEnrollmentRepository()
    service = new EnrollmentService(courses, users, enrollments)
  })

  async function createCourse(published = true) {
    const course = await courses.create({
      title: 'Cours de démonstration',
      description: null,
      createdBy: 'teacher-1',
    })
    course.set({ published })
    return course
  }

  it('auto-inscrit un apprenant à un cours publié', async () => {
    const course = await createCourse()
    const enrollment = await service.selfEnroll(course.id, 'learner-1', 'learner')

    expect(enrollment).toMatchObject({ courseId: course.id, learnerId: 'learner-1' })
  })

  it('refuse l’auto-inscription à un cours non publié et les doublons', async () => {
    const draft = await createCourse(false)
    await expect(service.selfEnroll(draft.id, 'learner-1', 'learner')).rejects.toMatchObject({
      status: 403,
    })

    const published = await createCourse()
    await service.selfEnroll(published.id, 'learner-1', 'learner')
    await expect(
      service.selfEnroll(published.id, 'learner-1', 'learner'),
    ).rejects.toMatchObject({ status: 409 })
  })

  it('permet au créateur d’inscrire un apprenant et refuse un autre professeur', async () => {
    const course = await createCourse()
    const learner = await users.create({
      name: 'Apprenant',
      email: 'learner@example.test',
      passwordHash: 'hash',
      role: 'learner',
    })

    await expect(
      service.enrollLearner(course.id, learner.id, 'teacher-2', 'teacher'),
    ).rejects.toMatchObject({ status: 403 })

    const enrollment = await service.enrollLearner(
      course.id,
      learner.id,
      'teacher-1',
      'teacher',
    )
    expect(enrollment.learnerId).toBe(learner.id)
  })

  it('limite les listes de cours au créateur et la liste personnelle aux apprenants', async () => {
    const course = await createCourse()
    await expect(
      service.listByCourse(course.id, 'teacher-2', 'teacher'),
    ).rejects.toMatchObject({ status: 403 })
    await expect(service.listMine('user-1', 'teacher')).rejects.toMatchObject({ status: 403 })
  })
})
