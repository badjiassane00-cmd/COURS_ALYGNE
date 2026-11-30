import type { User, UserRole } from '../../users/user.model.js'
import { NotFoundError } from '../../../shared/errors.js'
import { assertCanManageCourse } from '../course-access.js'
import type { ICourseRepository } from '../course.repository.js'
import type { ICourseModuleRepository } from '../course-modules/course-module.repository.js'
import type { CreateLessonInput } from './lesson.schema.js'
import type { Lesson } from './lesson.model.js'
import type { ILessonRepository } from './lesson.repository.js'

export interface ILessonService {
  create(
    moduleId: string,
    input: CreateLessonInput,
    actorId: string,
    actorRole: UserRole,
  ): Promise<Lesson>
}

export class LessonService implements ILessonService {
  constructor(
    private readonly courses: ICourseRepository,
    private readonly modules: ICourseModuleRepository,
    private readonly lessons: ILessonRepository,
  ) {}

  async create(
    moduleId: string,
    input: CreateLessonInput,
    actorId: string,
    actorRole: UserRole,
  ): Promise<Lesson> {
    const courseModule = await this.modules.findById(moduleId)
    if (!courseModule) throw new NotFoundError('Module introuvable.')

    const course = await this.courses.findById(courseModule.courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    assertCanManageCourse(course, actorId, actorRole)

    return this.lessons.create({
      moduleId,
      title: input.title,
      content: input.content ?? null,
      position: input.position ?? (await this.lessons.nextPosition(moduleId)),
    })
  }
 
}
