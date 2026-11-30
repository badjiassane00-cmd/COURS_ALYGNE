'use strict'

async function getIdCollation(queryInterface) {
  const [columns] = await queryInterface.sequelize.query(
    `SELECT CHARACTER_SET_NAME, COLLATION_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'id'`,
  )
  if (columns.length !== 1) throw new Error('Impossible de lire le format de users.id.')
  const { CHARACTER_SET_NAME: characterSet, COLLATION_NAME: collation } = columns[0]
  if (!/^[a-zA-Z0-9_]+$/.test(characterSet) || !/^[a-zA-Z0-9_]+$/.test(collation)) {
    throw new Error('Format MySQL invalide pour users.id.')
  }
  return { characterSet, collation }
}

module.exports = {
  async up(queryInterface, Sequelize) {
    const { characterSet, collation } = await getIdCollation(queryInterface)
    await queryInterface.removeConstraint('live_access_requests', 'live_requests_learner_fk')
    await queryInterface.sequelize.query(
      `ALTER TABLE live_access_requests MODIFY learner_id CHAR(36) CHARACTER SET ${characterSet} COLLATE ${collation} NULL`,
    )
    await queryInterface.addColumn('live_access_requests', 'guest_name', {
      type: Sequelize.STRING(80),
      allowNull: true,
    })
    await queryInterface.addConstraint('live_access_requests', {
      fields: ['learner_id'],
      type: 'foreign key',
      name: 'live_requests_learner_fk',
      references: { table: 'users', field: 'id' },
      onDelete: 'CASCADE',
    })
  },

  async down(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS total FROM live_access_requests WHERE learner_id IS NULL',
    )
    if (Number(rows[0].total) > 0) {
      throw new Error('Impossible de revenir en arrière : des demandes invitées existent encore.')
    }

    const { characterSet, collation } = await getIdCollation(queryInterface)
    await queryInterface.removeConstraint('live_access_requests', 'live_requests_learner_fk')
    await queryInterface.removeColumn('live_access_requests', 'guest_name')
    await queryInterface.sequelize.query(
      `ALTER TABLE live_access_requests MODIFY learner_id CHAR(36) CHARACTER SET ${characterSet} COLLATE ${collation} NOT NULL`,
    )
    await queryInterface.addConstraint('live_access_requests', {
      fields: ['learner_id'],
      type: 'foreign key',
      name: 'live_requests_learner_fk',
      references: { table: 'users', field: 'id' },
      onDelete: 'CASCADE',
    })
  },
}
