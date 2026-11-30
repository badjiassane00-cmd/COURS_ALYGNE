import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
  type Sequelize,
} from 'sequelize'
import { User } from '../users/user.model.js'
import { Enrollment } from '../enrollments/enrollment.model.js'
import { CourseModule } from './course-modules/course-module.model.js'

export class Course extends Model<InferAttributes<Course>, InferCreationAttributes<Course>> {
  declare id: CreationOptional<string>
  declare title: string
  declare description: CreationOptional<string | null>
  declare createdBy: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare imgUrl: CreationOptional<string | null>
  declare category: CreationOptional<string | null>
  declare published: CreationOptional<boolean>  
  declare deletedAt: CreationOptional<Date | null>
      declare creator?: NonAttribute<User>
      declare enrollments?: NonAttribute<Enrollment[]>
      declare modules?: NonAttribute<CourseModule[]>

  static initModel(sequelize: Sequelize): typeof Course {
    Course.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        title: { type: DataTypes.STRING(160), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        createdBy: { type: DataTypes.UUID, allowNull: false, field: 'created_by' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
        imgUrl: { type: DataTypes.STRING(255), allowNull: true, field: 'img' },
        category: { type: DataTypes.STRING(100), allowNull: true },
        published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        deletedAt: { type: DataTypes.DATE, allowNull: true, field: 'deleted_at' },
      //  teacher: {type: DataTypes.j, allowNull : false}

      },
      { sequelize, tableName: 'courses', modelName: 'Course', underscored: true, paranoid: true },
    )
    return Course
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      img_url: this.imgUrl,
      category: this.category,
      published: this.published,
      created_by: this.createdBy,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
      teacher: this.creator ? { id: this.creator.id, name: this.creator.name } : null,
      enrollments: this.enrollments,
      modules: this.modules,
    }
  }
}
