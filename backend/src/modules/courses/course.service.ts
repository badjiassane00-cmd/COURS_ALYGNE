import type { User, UserRole } from '../users/user.model.js'
import { ForbiddenError, NotFoundError } from '../../shared/errors.js'
import { assertCanManageCourse } from './course-access.js'
import type { Course } from './course.model.js'
import type { ICourseRepository } from './course.repository.js'
import type { CreateCourseInput, UpdateCourseInput } from './course.schema.js'

const COURSES_PER_PAGE = 2

export interface ICourseService {
  list(page: number): Promise<{
    courses: Course[]
    pagination: {
      page: number
      per_page: number
      total: number
      total_pages: number
     
    }
  }>
  show(id: string): Promise<Course>
  showPublic(id: string): Promise<Course>
  listManaged(actorId: string, actorRole: UserRole): Promise<Course[]>
  create(input: CreateCourseInput, createdBy: string): Promise<Course>
  update(
    id: string,
    input: UpdateCourseInput,
    actorId: string,
    actorRole: UserRole,
  ): Promise<Course>
  publish(id: string, actorId: string, actorRole: UserRole): Promise<Course>
  delete(id: string, actorId: string, actorRole: UserRole): Promise<void>
}

export class CourseService implements ICourseService {
  constructor(private readonly courses: ICourseRepository) {}

  async list(page: number) {
    const result = await this.courses.list({ page, perPage: COURSES_PER_PAGE })
    return {
      courses: result.rows,
      pagination: {
        page,
        per_page: COURSES_PER_PAGE,
        total: result.count,
        total_pages: Math.ceil(result.count / COURSES_PER_PAGE),
      },
    }
  }


  async show(id: string) {
    const course = await this.courses.findById(id)
    if (!course) throw new NotFoundError('Cours introuvable.')
    return course
  }

  async showPublic(id: string) {
    const course = await this.show(id)
    if (!course.published) throw new NotFoundError('Cours introuvable.')
    return course
  }

  async listManaged(actorId: string, actorRole: UserRole) {
    if (actorRole === 'admin') return this.courses.listAll()
    if (actorRole === 'teacher') {
      return this.courses.listByTeacher(actorId)
    }
    throw new ForbiddenError('Cette liste est réservée aux formateurs et aux administrateurs.')
  }

  async create(input: CreateCourseInput, createdBy: string) {
    return this.courses.create({
      title: input.title,
      description: input.description ?? null,
      imgUrl: input.imgUrl ?? null,
      category: input.category ?? null,
      published: input.published ?? false,
      createdBy,
    })
  }

  async update(id: string, input: UpdateCourseInput, actorId: string, actorRole: UserRole) {
    const course = await this.show(id)
    assertCanManageCourse(course, actorId, actorRole)
    return this.courses.update(course, input)
  }

  async publish(id: string, actorId: string, actorRole: UserRole) {
    const course = await this.show(id)
    assertCanManageCourse(course, actorId, actorRole)
    return this.courses.update(course, { published: true })
  }

  async delete(id: string, actorId: string, actorRole: UserRole): Promise<void> {
    const course = await this.show(id)
    assertCanManageCourse(course, actorId, actorRole)
    await this.courses.softDelete(course)
  }
}
