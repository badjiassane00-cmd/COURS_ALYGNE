import type { UserRole } from '../../users/user.model.js'
import { NotFoundError } from '../../../shared/errors.js'
import { assertCanManageCourse } from '../course-access.js'
import type { ICourseRepository } from '../course.repository.js'
import type { CreateCourseModuleInput } from './course-module.schema.js'
import type { CourseModule } from './course-module.model.js'
import type { ICourseModuleRepository } from './course-module.repository.js'

export interface ICourseModuleService {
  create(
    courseId: string,
    input: CreateCourseModuleInput,
    actorId: string,
    actorRole: UserRole,
  ): Promise<CourseModule>
}

export class CourseModuleService implements ICourseModuleService {
  constructor(
    private readonly courses: ICourseRepository,
    private readonly modules: ICourseModuleRepository,
  ) {}

  async create(
    courseId: string,
    input: CreateCourseModuleInput,
    actorId: string,
    actorRole: UserRole,
  ): Promise<CourseModule> {
    const course = await this.courses.findById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    assertCanManageCourse(course, actorId, actorRole)

    return this.modules.create({
      courseId,
      title: input.title,
      description: input.description ?? null,
      position: input.position ?? (await this.modules.nextPosition(courseId)),
    })
  }

}
