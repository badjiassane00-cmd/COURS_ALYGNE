'use strict'

async function getIdCollation(queryInterface, tableName) {
  const [columns] = await queryInterface.sequelize.query(
    `SELECT CHARACTER_SET_NAME, COLLATION_NAME
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = :tableName
       AND COLUMN_NAME = 'id'`,
    { replacements: { tableName } },
  )

  if (columns.length !== 1) {
    throw new Error(`Impossible de trouver la clé primaire de ${tableName}.`)
  }

  const { CHARACTER_SET_NAME: characterSet, COLLATION_NAME: collation } = columns[0]
  if (!/^[a-zA-Z0-9_]+$/.test(characterSet) || !/^[a-zA-Z0-9_]+$/.test(collation)) {
    throw new Error(`Jeu de caractères ou collation invalide pour ${tableName}.id.`)
  }
  return { characterSet, collation }
}

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('enrollments', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      course_id: { type: Sequelize.UUID, allowNull: false },
      learner_id: { type: Sequelize.UUID, allowNull: false },
      enrolled_at: { type: Sequelize.DATE, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    for (const [field, referencedTable] of [
      ['course_id', 'courses'],
      ['learner_id', 'users'],
    ]) {
      const { characterSet, collation } = await getIdCollation(queryInterface, referencedTable)
      await queryInterface.sequelize.query(
        `ALTER TABLE enrollments
         MODIFY ${field} CHAR(36) CHARACTER SET ${characterSet} COLLATE ${collation} NOT NULL`,
      )
    }

    await queryInterface.addConstraint('enrollments', {
      fields: ['course_id'],
      type: 'foreign key',
      name: 'enrollments_course_fk',
      references: { table: 'courses', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    })
    await queryInterface.addConstraint('enrollments', {
      fields: ['learner_id'],
      type: 'foreign key',
      name: 'enrollments_learner_fk',
      references: { table: 'users', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    })
    await queryInterface.addIndex('enrollments', ['course_id', 'learner_id'], {
      unique: true,
      name: 'enrollments_course_learner_uq',
    })
    await queryInterface.addIndex('enrollments', ['learner_id', 'enrolled_at'], {
      name: 'enrollments_learner_date_idx',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('enrollments')
  },
}
