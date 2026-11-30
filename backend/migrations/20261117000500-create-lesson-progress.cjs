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
    await queryInterface.createTable('lesson_progress', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      enrollment_id: { type: Sequelize.UUID, allowNull: false },
      lesson_id: { type: Sequelize.UUID, allowNull: false },
      progress_percent: { type: Sequelize.TINYINT.UNSIGNED, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    for (const [field, referencedTable] of [
      ['enrollment_id', 'enrollments'],
      ['lesson_id', 'lessons'],
    ]) {
      const { characterSet, collation } = await getIdCollation(queryInterface, referencedTable)
      await queryInterface.sequelize.query(
        `ALTER TABLE lesson_progress
         MODIFY ${field} CHAR(36) CHARACTER SET ${characterSet} COLLATE ${collation} NOT NULL`,
      )
    }

    await queryInterface.addConstraint('lesson_progress', {
      fields: ['enrollment_id'],
      type: 'foreign key',
      name: 'lesson_progress_enrollment_fk',
      references: { table: 'enrollments', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    })
    await queryInterface.addConstraint('lesson_progress', {
      fields: ['lesson_id'],
      type: 'foreign key',
      name: 'lesson_progress_lesson_fk',
      references: { table: 'lessons', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    })
    await queryInterface.addIndex('lesson_progress', ['enrollment_id', 'lesson_id'], {
      unique: true,
      name: 'lesson_progress_enrollment_lesson_uq',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('lesson_progress')
  },
}
