import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
  type Sequelize,
} from 'sequelize'
import type { Course } from '../courses/course.model.js'
import type { LessonProgress } from './progress/lesson-progress.model.js'
import type { User } from '../users/user.model.js'

export class Enrollment extends Model<
  InferAttributes<Enrollment>,
  InferCreationAttributes<Enrollment>
> {
  declare id: CreationOptional<string>
  declare courseId: string
  declare learnerId: string
  declare enrolledAt: CreationOptional<Date>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare course?: NonAttribute<Course>
  declare learner?: NonAttribute<User>
  declare progress?: NonAttribute<LessonProgress[]>

  static initModel(sequelize: Sequelize): typeof Enrollment {
    Enrollment.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        courseId: { type: DataTypes.UUID, allowNull: false, field: 'course_id' },
        learnerId: { type: DataTypes.UUID, allowNull: false, field: 'learner_id' },
        enrolledAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
          field: 'enrolled_at',
        },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'enrollments', modelName: 'Enrollment', underscored: true },
    )
    return Enrollment
  }

  toJSON() {
    return {
      id: this.id,
      course_id: this.courseId,
      learner_id: this.learnerId,
      enrolled_at: this.enrolledAt,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
      ...(this.learner
        ? { learner: { id: this.learner.id, name: this.learner.name, email: this.learner.email } }
        : {}),
      ...(this.course ? { course: this.course.toJSON() } : {}),
      ...(this.progress ? { progress: this.progress } : {}),
    }
  }
}
