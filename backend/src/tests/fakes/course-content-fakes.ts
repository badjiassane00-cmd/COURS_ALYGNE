import { randomUUID } from 'node:crypto'
import { initializeModels } from '../../database/models.js'
import { Course } from '../../modules/courses/course.model.js'
import type {
  CreateCourseRecord,
  ICourseRepository,
  ListCoursesInput,
  ListCoursesResult,
  UpdateCourseRecord,
} from '../../modules/courses/course.repository.js'
import { CourseModule } from '../../modules/courses/course-modules/course-module.model.js'
import type {
  CreateCourseModuleRecord,
  ICourseModuleRepository,
} from '../../modules/courses/course-modules/course-module.repository.js'
import { Lesson } from '../../modules/courses/lessons/lesson.model.js'
import type {
  CreateLessonRecord,
  ILessonRepository,
} from '../../modules/courses/lessons/lesson.repository.js'

initializeModels()

export class InMemoryCourseRepository implements ICourseRepository {
  readonly records: Course[] = []

  list(input: ListCoursesInput): Promise<ListCoursesResult> {
    const records = this.records
      .filter((course) => course.deletedAt === null)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    const offset = (input.page - 1) * input.perPage
    return Promise.resolve({
      rows: records.slice(offset, offset + input.perPage),
      count: records.length,
    })
  }

  listByTeacher(teacherId: string): Promise<Course[]> {
    return Promise.resolve(this.records.filter((course) => course.createdBy === teacherId))
  }

  listAll(): Promise<Course[]> {
    return Promise.resolve(this.records.filter((course) => course.deletedAt === null))
  }

  findById(id: string): Promise<Course | null> {
    return Promise.resolve(
      this.records.find((course) => course.id === id && course.deletedAt === null) ?? null,
    )
  }

  create(data: CreateCourseRecord): Promise<Course> {
    const now = new Date()
    const course = Course.build({
      id: randomUUID(),
      ...data,
      imgUrl: data.imgUrl ?? null,
      category: null,
      published: false,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    })
    this.records.push(course)
    return Promise.resolve(course)
  }

  update(course: Course, data: UpdateCourseRecord): Promise<Course> {
    course.set({ ...data, updatedAt: new Date() })
    return Promise.resolve(course)
  }

  async softDelete(course: Course): Promise<void> {
    course.set({ deletedAt: new Date() })
  }
}

export class InMemoryCourseModuleRepository implements ICourseModuleRepository {
  readonly records: CourseModule[] = []

  findById(id: string): Promise<CourseModule | null> {
    return Promise.resolve(this.records.find((module) => module.id === id) ?? null)
  }

  nextPosition(courseId: string): Promise<number> {
    const positions = this.records
      .filter((module) => module.courseId === courseId)
      .map((module) => module.position)
    return Promise.resolve(positions.length === 0 ? 0 : Math.max(...positions) + 1)
  }

  create(data: CreateCourseModuleRecord): Promise<CourseModule> {
    const now = new Date()
    const courseModule = CourseModule.build({
      id: randomUUID(),
      ...data,
      createdAt: now,
      updatedAt: now,
    })
    this.records.push(courseModule)
    return Promise.resolve(courseModule)
  }

  async delete(module: CourseModule): Promise<void> {
    const index = this.records.findIndex((record) => record.id === module.id)
    if (index >= 0) this.records.splice(index, 1)
  }
}

export class InMemoryLessonRepository implements ILessonRepository {
  readonly records: Lesson[] = []

  findById(id: string): Promise<Lesson | null> {
    return Promise.resolve(this.records.find((lesson) => lesson.id === id) ?? null)
  }

  nextPosition(moduleId: string): Promise<number> {
    const positions = this.records
      .filter((lesson) => lesson.moduleId === moduleId)
      .map((lesson) => lesson.position)
    return Promise.resolve(positions.length === 0 ? 0 : Math.max(...positions) + 1)
  }

  create(data: CreateLessonRecord): Promise<Lesson> {
    const now = new Date()
    const lesson = Lesson.build({
      id: randomUUID(),
      ...data,
      createdAt: now,
      updatedAt: now,
    })
    this.records.push(lesson)
    return Promise.resolve(lesson)
  }
}
