import { CourseModule } from './course-module.model.js'

export interface CreateCourseModuleRecord {
  courseId: string
  title: string
  description: string | null
  position: number
}

export interface ICourseModuleRepository {
  findById(id: string): Promise<CourseModule | null>
  nextPosition(courseId: string): Promise<number>
  create(data: CreateCourseModuleRecord): Promise<CourseModule>
  delete(module: CourseModule): Promise<void>
}

export class CourseModuleRepository implements ICourseModuleRepository {
  findById(id: string): Promise<CourseModule | null> {
    return CourseModule.findByPk(id)
  }

  async nextPosition(courseId: string): Promise<number> {
    const highestPosition = await CourseModule.max('position', { where: { courseId } })
    return highestPosition === null ? 0 : Number(highestPosition) + 1
  }

  create(data: CreateCourseModuleRecord): Promise<CourseModule> {
    return CourseModule.create(data)
  }

  async delete(module: CourseModule): Promise<void> {
    await module.destroy()
  }
}
