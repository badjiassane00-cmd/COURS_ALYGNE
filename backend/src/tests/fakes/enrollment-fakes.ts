import { randomUUID } from 'node:crypto'
import { initializeModels } from '../../database/models.js'
import type {
  CreateEnrollmentRecord,
  IEnrollmentRepository,
} from '../../modules/enrollments/enrollment.repository.js'
import { Enrollment } from '../../modules/enrollments/enrollment.model.js'
import type {
  ILessonProgressRepository,
  SetLessonProgressRecord,
} from '../../modules/enrollments/progress/lesson-progress.repository.js'
import { LessonProgress } from '../../modules/enrollments/progress/lesson-progress.model.js'

initializeModels()

export class InMemoryEnrollmentRepository implements IEnrollmentRepository {
  readonly records: Enrollment[] = []

  findById(id: string): Promise<Enrollment | null> {
    return Promise.resolve(this.records.find((enrollment) => enrollment.id === id) ?? null)
  }

  findByCourseAndLearner(courseId: string, learnerId: string): Promise<Enrollment | null> {
    return Promise.resolve(
      this.records.find(
        (enrollment) => enrollment.courseId === courseId && enrollment.learnerId === learnerId,
      ) ?? null,
    )
  }

  create(data: CreateEnrollmentRecord): Promise<Enrollment> {
    const now = new Date()
    const enrollment = Enrollment.build({
      id: randomUUID(),
      ...data,
      enrolledAt: now,
      createdAt: now,
      updatedAt: now,
    })
    this.records.push(enrollment)
    return Promise.resolve(enrollment)
  }

  listByCourse(courseId: string): Promise<Enrollment[]> {
    return Promise.resolve(this.records.filter((enrollment) => enrollment.courseId === courseId))
  }

  listByLearner(learnerId: string): Promise<Enrollment[]> {
    return Promise.resolve(this.records.filter((enrollment) => enrollment.learnerId === learnerId))
  }
}

export class InMemoryLessonProgressRepository implements ILessonProgressRepository {
  readonly records: LessonProgress[] = []

  async set(data: SetLessonProgressRecord): Promise<LessonProgress> {
    const existing = this.records.find(
      (progress) =>
        progress.enrollmentId === data.enrollmentId && progress.lessonId === data.lessonId,
    )
    if (existing) {
      existing.set({ progressPercent: data.progressPercent, updatedAt: new Date() })
      return existing
    }

    const now = new Date()
    const progress = LessonProgress.build({
      id: randomUUID(),
      ...data,
      createdAt: now,
      updatedAt: now,
    })
    this.records.push(progress)
    return progress
  }
}
