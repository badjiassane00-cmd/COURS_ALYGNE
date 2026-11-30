import { LessonProgress } from './lesson-progress.model.js'

export interface SetLessonProgressRecord {
  enrollmentId: string
  lessonId: string
  progressPercent: number
}

export interface ILessonProgressRepository {
  set(data: SetLessonProgressRecord): Promise<LessonProgress>
}

export class LessonProgressRepository implements ILessonProgressRepository {
  async set(data: SetLessonProgressRecord): Promise<LessonProgress> {
    const [progress] = await LessonProgress.findOrCreate({
      where: { enrollmentId: data.enrollmentId, lessonId: data.lessonId },
      defaults: data,
    })
    return progress.update({ progressPercent: data.progressPercent })
  }
}
