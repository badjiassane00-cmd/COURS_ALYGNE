import { Course } from '../courses/course.model.js'
import { LessonProgress } from './progress/lesson-progress.model.js'
import { User } from '../users/user.model.js'
import { Enrollment } from './enrollment.model.js'

export interface CreateEnrollmentRecord {
  courseId: string
  learnerId: string
}

export interface IEnrollmentRepository {
  findById(id: string): Promise<Enrollment | null>
  findByCourseAndLearner(courseId: string, learnerId: string): Promise<Enrollment | null>
  create(data: CreateEnrollmentRecord): Promise<Enrollment>
  listByCourse(courseId: string): Promise<Enrollment[]>
  listByLearner(learnerId: string): Promise<Enrollment[]>
}

export class EnrollmentRepository implements IEnrollmentRepository {
  findById(id: string): Promise<Enrollment | null> {
    return Enrollment.findByPk(id)
  }

  findByCourseAndLearner(courseId: string, learnerId: string): Promise<Enrollment | null> {
    return Enrollment.findOne({ where: { courseId, learnerId } })
  }

  create(data: CreateEnrollmentRecord): Promise<Enrollment> {
    return Enrollment.create(data)
  }

  listByCourse(courseId: string): Promise<Enrollment[]> {
    return Enrollment.findAll({
      where: { courseId },
      include: [{ model: User, as: 'learner', attributes: ['id', 'name', 'email'] }],
      order: [['enrolledAt', 'DESC']],
    })
  }

  listByLearner(learnerId: string): Promise<Enrollment[]> {
    return Enrollment.findAll({
      where: { learnerId },
      include: [
        {
          model: Course,
          as: 'course',
          include: [{ model: User, as: 'creator', attributes: ['id', 'name'] }],
        },
        { model: LessonProgress, as: 'progress' },
      ],
      order: [['enrolledAt', 'DESC']],
    })
  }
}
