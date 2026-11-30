import { AuthAuditEvent } from '../modules/auth/auth-audit-event.model.js'
import { OneTimeToken } from '../modules/auth/one-time-token.model.js'
import { RefreshToken } from '../modules/auth/refresh-token.model.js'
import { User } from '../modules/users/user.model.js'
import { Course } from '../modules/courses/course.model.js'
import { CourseModule } from '../modules/courses/course-modules/course-module.model.js'
import { Lesson } from '../modules/courses/lessons/lesson.model.js'
import { Enrollment } from '../modules/enrollments/enrollment.model.js'
import { LessonProgress } from '../modules/enrollments/progress/lesson-progress.model.js'
import { LiveAccessRequest, LiveSession } from '../modules/live/live.model.js'
import { sequelize } from './sequelize.js'

let initialized = false

export function initializeModels(): void {
  if (initialized) return

  User.initModel(sequelize)
  Course.initModel(sequelize)
  CourseModule.initModel(sequelize)
  Lesson.initModel(sequelize)
  Enrollment.initModel(sequelize)
  LessonProgress.initModel(sequelize)
  // The live models are defined at import time; define associations only after
  // their targets (User and Course) have been initialized.
  LiveSession.belongsTo(Course, { foreignKey: 'courseId', as: 'course' })
  LiveSession.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' })
  LiveAccessRequest.belongsTo(LiveSession, { foreignKey: 'sessionId', as: 'session' })
  LiveAccessRequest.belongsTo(User, { foreignKey: 'learnerId', as: 'learner' })
  RefreshToken.initModel(sequelize)
  OneTimeToken.initModel(sequelize)
  AuthAuditEvent.initModel(sequelize)

  User.hasMany(RefreshToken, {
    foreignKey: 'userId',
    as: 'refreshTokens',
    onDelete: 'CASCADE',
  })
  User.hasMany(Course, { foreignKey: 'createdBy', as: 'courses', onDelete: 'RESTRICT' })
  Course.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' })
  Course.hasMany(CourseModule, {
    foreignKey: 'courseId',
    as: 'modules',
    onDelete: 'CASCADE',
  })
  CourseModule.belongsTo(Course, { foreignKey: 'courseId', as: 'course' })
  CourseModule.hasMany(Lesson, {
    foreignKey: 'moduleId',
    as: 'lessons',
    onDelete: 'CASCADE',
  })
  Lesson.belongsTo(CourseModule, { foreignKey: 'moduleId', as: 'module' })
  Course.hasMany(Enrollment, { foreignKey: 'courseId', as: 'enrollments', onDelete: 'CASCADE' })
  Enrollment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' })
  User.hasMany(Enrollment, { foreignKey: 'learnerId', as: 'enrollments', onDelete: 'CASCADE' })
  Enrollment.belongsTo(User, { foreignKey: 'learnerId', as: 'learner' })
  Enrollment.hasMany(LessonProgress, {
    foreignKey: 'enrollmentId',
    as: 'progress',
    onDelete: 'CASCADE',
  })
 
  LessonProgress.belongsTo(Enrollment, { foreignKey: 'enrollmentId', as: 'enrollment' })
  Lesson.hasMany(LessonProgress, {
    foreignKey: 'lessonId',
    as: 'progress',
    onDelete: 'CASCADE',
  })
  LessonProgress.belongsTo(Lesson, { foreignKey: 'lessonId', as: 'lesson' })
  RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' })
  RefreshToken.belongsTo(RefreshToken, {
    foreignKey: 'replacedById',
    as: 'replacement',
  })

  User.hasMany(OneTimeToken, {
    foreignKey: 'userId',
    as: 'oneTimeTokens',
    onDelete: 'CASCADE',
  })
  OneTimeToken.belongsTo(User, { foreignKey: 'userId', as: 'user' })

  User.hasMany(AuthAuditEvent, {
    foreignKey: 'userId',
    as: 'authAuditEvents',
    onDelete: 'SET NULL',
  })
  AuthAuditEvent.belongsTo(User, { foreignKey: 'userId', as: 'user' })

  initialized = true
}

export const Models = {
  User,
  Course,
  CourseModule,
  Lesson,
  Enrollment,
  LessonProgress,
  RefreshToken,
  OneTimeToken,
  AuthAuditEvent,
}
