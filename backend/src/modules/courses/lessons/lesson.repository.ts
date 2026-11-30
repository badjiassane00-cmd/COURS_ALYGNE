import { createLessonController } from './lesson.controller.js'
import { Lesson } from './lesson.model.js'

export interface CreateLessonRecord {
  moduleId: string
  title: string
  content: string | null
  position: number
}

export interface ILessonRepository {
  findById(id: string): Promise<Lesson | null>
  nextPosition(moduleId: string): Promise<number>
  create(data: CreateLessonRecord): Promise<Lesson>
}

export class LessonRepository implements ILessonRepository {
  findById(id: string): Promise<Lesson | null> {
    return Lesson.findByPk(id)
  }

  async nextPosition(moduleId: string): Promise<number> {
    const highestPosition = await Lesson.max('position', { where: { moduleId } })
    return highestPosition === null ? 0 : Number(highestPosition) + 1
  }

  create(data: CreateLessonRecord): Promise<Lesson> {
    return Lesson.create(data)
  }
  update(data : CreateLessonRecord){
  return Lesson.update(data, { where: { moduleId: data.moduleId } })
  }
  
}


