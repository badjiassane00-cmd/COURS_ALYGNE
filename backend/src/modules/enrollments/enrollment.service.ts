import type { UserRole } from '../users/user.model.js'
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors.js'
import { assertCanManageCourse } from '../courses/course-access.js'
import type { ICourseRepository } from '../courses/course.repository.js'
import type { IUserRepository } from '../users/user.repository.js'
import type { Enrollment } from './enrollment.model.js'
import type { IEnrollmentRepository } from './enrollment.repository.js'

export interface IEnrollmentService {
  selfEnroll(courseId: string, learnerId: string, role: UserRole): Promise<Enrollment>
  enrollLearner(
    courseId: string,
    learnerId: string,
    actorId: string,
    actorRole: UserRole,
  ): Promise<Enrollment>
  listByCourse(courseId: string, actorId: string, actorRole: UserRole): Promise<Enrollment[]>
  listMine(learnerId: string, role: UserRole): Promise<Enrollment[]>
}

export class EnrollmentService implements IEnrollmentService {
  constructor(
    private readonly courses: Pick<ICourseRepository, 'findById'>,
    private readonly users: Pick<IUserRepository, 'findById'>,
    private readonly enrollments: IEnrollmentRepository,
  ) {}

  async selfEnroll(courseId: string, learnerId: string, role: UserRole): Promise<Enrollment> {
    if (role !== 'learner') {
      throw new ForbiddenError('Seuls les apprenants peuvent s’auto-inscrire.')
    }

    const course = await this.requireCourse(courseId)
    if (!course.published) {
      throw new ForbiddenError('Ce cours n’est pas publié.')
    }

    return this.createEnrollment(courseId, learnerId)
  }

  async enrollLearner(
    courseId: string,
    learnerId: string,
    actorId: string,
    actorRole: UserRole,
  ): Promise<Enrollment> {
    const course = await this.requireCourse(courseId)
    assertCanManageCourse(course, actorId, actorRole)

    const learner = await this.users.findById(learnerId)
    if (!learner) throw new NotFoundError('Apprenant introuvable.')
    if (learner.role !== 'learner') {
      throw new BadRequestError('Seul un utilisateur ayant le rôle apprenant peut être inscrit.')
    }
    if (!learner.isActive) throw new ForbiddenError('Ce compte apprenant est désactivé.')

    return this.createEnrollment(courseId, learnerId)
  }

  async listByCourse(
    courseId: string,
    actorId: string,
    actorRole: UserRole,
  ): Promise<Enrollment[]> {
    const course = await this.requireCourse(courseId)
    assertCanManageCourse(course, actorId, actorRole)
    return this.enrollments.listByCourse(courseId)
  }

  async listMine(learnerId: string, role: UserRole): Promise<Enrollment[]> {
    if (role !== 'learner') {
      throw new ForbiddenError('Cette liste est réservée aux apprenants.')
    }
    return this.enrollments.listByLearner(learnerId)
  }

  private async requireCourse(courseId: string) {
    const course = await this.courses.findById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    return course
  }

  private async createEnrollment(courseId: string, learnerId: string): Promise<Enrollment> {
    if (await this.enrollments.findByCourseAndLearner(courseId, learnerId)) {
      throw new ConflictError('Cet apprenant est déjà inscrit à ce cours.', undefined, 'ALREADY_ENROLLED')
    }
    return this.enrollments.create({ courseId, learnerId })
  }
}
