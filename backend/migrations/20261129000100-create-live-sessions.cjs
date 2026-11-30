'use strict'

async function getIdCollation(queryInterface, tableName) {
  const [columns] = await queryInterface.sequelize.query(
    `SELECT CHARACTER_SET_NAME, COLLATION_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :tableName AND COLUMN_NAME = 'id'`,
    { replacements: { tableName } },
  )
  if (columns.length !== 1) throw new Error(`Impossible de lire le format de ${tableName}.id.`)
  const { CHARACTER_SET_NAME: characterSet, COLLATION_NAME: collation } = columns[0]
  if (!/^[a-zA-Z0-9_]+$/.test(characterSet) || !/^[a-zA-Z0-9_]+$/.test(collation)) {
    throw new Error(`Format MySQL invalide pour ${tableName}.id.`)
  }
  return { characterSet, collation }
}

async function matchForeignKeyId(queryInterface, tableName, field, referencedTable) {
  const { characterSet, collation } = await getIdCollation(queryInterface, referencedTable)
  await queryInterface.sequelize.query(
    `ALTER TABLE ${tableName} MODIFY ${field} CHAR(36) CHARACTER SET ${characterSet} COLLATE ${collation} NOT NULL`,
  )
}

module.exports = {
  async up(queryInterface, Sequelize) {
    // MySQL implicitly commits DDL. Refuse a partial rerun instead of deleting
    // potentially useful live records without an explicit operator decision.
    const tables = await queryInterface.showAllTables()
    if (tables.includes('live_access_requests') || tables.includes('live_sessions')) {
      throw new Error('Une table Live existe déjà. Vérifiez son état avant de relancer cette migration.')
    }
    await queryInterface.createTable('live_sessions', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      course_id: { type: Sequelize.UUID, allowNull: false },
      teacher_id: { type: Sequelize.UUID, allowNull: false },
      access_mode: { type: Sequelize.ENUM('enrolled', 'public', 'waiting_room'), allowNull: false },
      room_url: { type: Sequelize.STRING(2048), allowNull: false },
      status: { type: Sequelize.ENUM('live', 'ended'), allowNull: false, defaultValue: 'live' },
      created_at: { type: Sequelize.DATE, allowNull: false },
      ended_at: { type: Sequelize.DATE, allowNull: true },
    })
    await matchForeignKeyId(queryInterface, 'live_sessions', 'course_id', 'courses')
    await matchForeignKeyId(queryInterface, 'live_sessions', 'teacher_id', 'users')
    await queryInterface.addConstraint('live_sessions', { fields: ['course_id'], type: 'foreign key', name: 'live_sessions_course_fk', references: { table: 'courses', field: 'id' }, onDelete: 'CASCADE' })
    await queryInterface.addConstraint('live_sessions', { fields: ['teacher_id'], type: 'foreign key', name: 'live_sessions_teacher_fk', references: { table: 'users', field: 'id' }, onDelete: 'CASCADE' })
    await queryInterface.createTable('live_access_requests', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      session_id: { type: Sequelize.UUID, allowNull: false },
      learner_id: { type: Sequelize.UUID, allowNull: false },
      status: { type: Sequelize.ENUM('pending', 'accepted', 'rejected'), allowNull: false, defaultValue: 'pending' },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })
    await matchForeignKeyId(queryInterface, 'live_access_requests', 'session_id', 'live_sessions')
    await matchForeignKeyId(queryInterface, 'live_access_requests', 'learner_id', 'users')
    await queryInterface.addConstraint('live_access_requests', { fields: ['session_id'], type: 'foreign key', name: 'live_requests_session_fk', references: { table: 'live_sessions', field: 'id' }, onDelete: 'CASCADE' })
    await queryInterface.addConstraint('live_access_requests', { fields: ['learner_id'], type: 'foreign key', name: 'live_requests_learner_fk', references: { table: 'users', field: 'id' }, onDelete: 'CASCADE' })
    await queryInterface.addIndex('live_access_requests', ['session_id', 'learner_id'], { unique: true, name: 'live_requests_session_learner_uq' })
  },
  async down(queryInterface) {
    await queryInterface.dropTable('live_access_requests')
    await queryInterface.dropTable('live_sessions')
  },
}
