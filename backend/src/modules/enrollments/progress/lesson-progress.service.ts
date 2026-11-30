import { ForbiddenError, NotFoundError } from '../../../shared/errors.js'
import type { ICourseModuleRepository } from '../../courses/course-modules/course-module.repository.js'
import type { ILessonRepository } from '../../courses/lessons/lesson.repository.js'
import type { UserRole } from '../../users/user.model.js'
import type { Enrollment } from '../enrollment.model.js'
import type { IEnrollmentRepository } from '../enrollment.repository.js'
import type { LessonProgress } from './lesson-progress.model.js'
import type { ILessonProgressRepository } from './lesson-progress.repository.js'

export interface ILessonProgressService {
  update(
    enrollmentId: string,
    lessonId: string,
    learnerId: string,
    role: UserRole,
    progressPercent: number,
  ): Promise<LessonProgress>
}

export class LessonProgressService implements ILessonProgressService {
  constructor(
    private readonly enrollments: Pick<IEnrollmentRepository, 'findById'>,
    private readonly lessons: Pick<ILessonRepository, 'findById'>,
    private readonly modules: Pick<ICourseModuleRepository, 'findById'>,
    private readonly progress: ILessonProgressRepository,
  ) {}

  async update(
    enrollmentId: string,
    lessonId: string,
    learnerId: string,
    role: UserRole,
    progressPercent: number,
  ): Promise<LessonProgress> {
    if (role !== 'learner') {
      throw new ForbiddenError('Seul l’apprenant inscrit peut modifier sa progression.')
    }

    const enrollment = await this.enrollments.findById(enrollmentId)
    if (!enrollment) throw new NotFoundError('Inscription introuvable.')
    this.assertEnrollmentOwner(enrollment, learnerId)

    const lesson = await this.lessons.findById(lessonId)
    if (!lesson) throw new NotFoundError('Leçon introuvable.')

    const courseModule = await this.modules.findById(lesson.moduleId)
    if (!courseModule || courseModule.courseId !== enrollment.courseId) {
      throw new NotFoundError('Cette leçon ne fait pas partie du cours de l’inscription.')
    }

    return this.progress.set({ enrollmentId, lessonId, progressPercent })
  }

  private assertEnrollmentOwner(enrollment: Enrollment, learnerId: string): void {
    if (enrollment.learnerId !== learnerId) {
      throw new ForbiddenError('Vous ne pouvez modifier que la progression de votre inscription.')
    }
  }
}
