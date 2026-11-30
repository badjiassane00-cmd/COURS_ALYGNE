import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export class Lesson extends Model<InferAttributes<Lesson>, InferCreationAttributes<Lesson>> {
  declare id: CreationOptional<string>
  declare moduleId: string
  declare title: string
  declare content: CreationOptional<string | null>
  declare position: CreationOptional<number>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof Lesson {
    Lesson.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        moduleId: { type: DataTypes.UUID, allowNull: false, field: 'module_id' },
        title: { type: DataTypes.STRING(160), allowNull: false },
        content: { type: DataTypes.TEXT, allowNull: true },
        position: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'lessons', modelName: 'Lesson', underscored: true },
    )
    return Lesson
  }

  toJSON() {
    return {
      id: this.id,
      module_id: this.moduleId,
      title: this.title,
      content: this.content,
      position: this.position,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    }
  }
}
