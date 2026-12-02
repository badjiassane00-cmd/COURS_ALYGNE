import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from 'sequelize'
import { sequelize } from '../../database/sequelize.js'
import type { User } from '../users/user.model.js'

export type LiveAccessMode = 'enrolled' | 'public' | 'waiting_room'
export type LiveSessionStatus = 'scheduled' | 'live' | 'ended'
export type LiveAccessRequestStatus = 'pending' | 'accepted' | 'rejected'

export class LiveSession extends Model<
  InferAttributes<LiveSession>,
  InferCreationAttributes<LiveSession>
> {
  declare id: CreationOptional<string>
  declare courseId: string
  declare teacherId: string
  declare accessMode: LiveAccessMode
  declare roomUrl: string | null
  declare status: LiveSessionStatus
  declare scheduledAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare endedAt: CreationOptional<Date | null>
}

LiveSession.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    courseId: { type: DataTypes.UUID, field: 'course_id', allowNull: false },
    teacherId: { type: DataTypes.UUID, field: 'teacher_id', allowNull: false },
    accessMode: {
      type: DataTypes.ENUM('enrolled', 'public', 'waiting_room'),
      field: 'access_mode',
      allowNull: false,
    },
    roomUrl: { type: DataTypes.STRING(2048), field: 'room_url', allowNull: true },
    status: {
      type: DataTypes.ENUM('scheduled', 'live', 'ended'),
      allowNull: false,
      defaultValue: 'live',
    },
    scheduledAt: { type: DataTypes.DATE, field: 'scheduled_at', allowNull: true },
    createdAt: {
      type: DataTypes.DATE,
      field: 'created_at',
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    endedAt: { type: DataTypes.DATE, field: 'ended_at', allowNull: true },
  },
  { sequelize, tableName: 'live_sessions', modelName: 'LiveSession', timestamps: false },
)

export class LiveAccessRequest extends Model<
  InferAttributes<LiveAccessRequest>,
  InferCreationAttributes<LiveAccessRequest>
> {
  declare id: CreationOptional<string>
  declare sessionId: string
  declare learnerId: string | null
  declare guestName: CreationOptional<string | null>
  declare status: LiveAccessRequestStatus
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare learner?: User

  toJSON() {
    return {
      id: this.id,
      session_id: this.sessionId,
      learner_id: this.learnerId,
      guest_name: this.guestName,
      status: this.status,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
      ...(this.learner
        ? { learner: { id: this.learner.id, name: this.learner.name, email: this.learner.email } }
        : {}),
    }
  }
}

LiveAccessRequest.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sessionId: { type: DataTypes.UUID, field: 'session_id', allowNull: false },
    learnerId: { type: DataTypes.UUID, field: 'learner_id', allowNull: true },
    guestName: { type: DataTypes.STRING(80), field: 'guest_name', allowNull: true },
    status: {
      type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    },
    createdAt: {
      type: DataTypes.DATE,
      field: 'created_at',
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      field: 'updated_at',
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  { sequelize, tableName: 'live_access_requests', modelName: 'LiveAccessRequest', timestamps: false },
)
