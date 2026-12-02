import { Course } from './course.model.js'
import { User } from '../users/user.model.js'
import { CourseModule } from './course-modules/course-module.model.js'
import { Lesson } from './lessons/lesson.model.js'

export interface CreateCourseRecord {
  title: string
  description: string | null
  imgUrl?: string | null
  category?: string | null
  published?: boolean
  createdBy: string
}

export type UpdateCourseRecord = Partial<
  Pick<Course, 'title' | 'description' | 'imgUrl' | 'category' | 'published'>
>

export interface ListCoursesInput {
  page: number
  perPage: number
}

export interface ListCoursesResult {
  rows: Course[]
  count: number
}

export interface ICourseTeacherRepository {
  listByTeacher(teacherId: string): Promise<Course[]>
}

export interface ICourseRepository {
  list(input: ListCoursesInput): Promise<ListCoursesResult>
  findById(id: string): Promise<Course | null>
  create(data: CreateCourseRecord): Promise<Course>
  update(course: Course, data: UpdateCourseRecord): Promise<Course>
  softDelete(course: Course): Promise<void>
  listByTeacher(teacherId: string): Promise<Course[]>
  listAll(): Promise<Course[]>
}

export class CourseRepository implements ICourseRepository {
  list(input: ListCoursesInput): Promise<ListCoursesResult> {
    return Course.findAndCountAll({
      where: { published: true },
      include: [{ model: User, as: 'creator', attributes: ['id', 'name'] }],
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['createdAt', 'DESC']],
    })
  }


  listByTeacher(teacherId: string): Promise<Course[]> {
    return Course.findAll({
      where: { createdBy: teacherId },
      include: [
        {
          model: CourseModule,
          as: 'modules',
          include: [{ model: Lesson, as: 'lessons' }],
        },
      ],
      order: [
        ['createdAt', 'DESC'],
        [{ model: CourseModule, as: 'modules' }, 'position', 'ASC'],
        [
          { model: CourseModule, as: 'modules' },
          { model: Lesson, as: 'lessons' },
          'position',
          'ASC',
        ],
      ],
    })
  }

  listAll(): Promise<Course[]> {
    return Course.findAll({
      include: [{ model: User, as: 'creator', attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']],
    })
  }

  findById(id: string): Promise<Course | null> {
    return Course.findByPk(id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name'] },
        {
          model: CourseModule,
          as: 'modules',
          include: [{ model: Lesson, as: 'lessons' }],
        },
      ],
      order: [
        [{ model: CourseModule, as: 'modules' }, 'position', 'ASC'],
        [
          { model: CourseModule, as: 'modules' },
          { model: Lesson, as: 'lessons' },
          'position',
          'ASC',
        ],
      ],
    })
  }

  create(data: CreateCourseRecord): Promise<Course> {
    return Course.create(data)
  }

  update(course: Course, data: UpdateCourseRecord): Promise<Course> {
    return course.update(data)
  }

  async softDelete(course: Course): Promise<void> {
    await course.destroy()
  }
}
