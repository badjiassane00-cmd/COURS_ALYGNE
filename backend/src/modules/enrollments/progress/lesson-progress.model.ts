import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export class LessonProgress extends Model<
  InferAttributes<LessonProgress>,
  InferCreationAttributes<LessonProgress>
> {
  declare id: CreationOptional<string>
  declare enrollmentId: string
  declare lessonId: string
  declare progressPercent: number
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof LessonProgress {
    LessonProgress.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        enrollmentId: { type: DataTypes.UUID, allowNull: false, field: 'enrollment_id' },
        lessonId: { type: DataTypes.UUID, allowNull: false, field: 'lesson_id' },
        progressPercent: {
          type: DataTypes.TINYINT.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
          field: 'progress_percent',
        },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      {
        sequelize,
        tableName: 'lesson_progress',
        modelName: 'LessonProgress',
        underscored: true,
      },
    )
    return LessonProgress
  }

  toJSON() {
    return {
      id: this.id,
      enrollment_id: this.enrollmentId,
      lesson_id: this.lessonId,
      progress_percent: this.progressPercent,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    }
  }
}
