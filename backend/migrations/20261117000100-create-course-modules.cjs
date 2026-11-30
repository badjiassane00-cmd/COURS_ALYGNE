'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('course_modules', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      course_id: {
        type: Sequelize.UUID,
        allowNull: false,
      },
      title: { type: Sequelize.STRING(160), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      position: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    const [courseIdColumns] = await queryInterface.sequelize.query(
      `SELECT CHARACTER_SET_NAME, COLLATION_NAME
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'courses'
         AND COLUMN_NAME = 'id'`,
    )
    if (courseIdColumns.length !== 1) {
      throw new Error('Impossible de trouver la colonne courses.id.')
    }

    const { CHARACTER_SET_NAME: characterSet, COLLATION_NAME: collation } = courseIdColumns[0]
    if (!/^[a-zA-Z0-9_]+$/.test(characterSet) || !/^[a-zA-Z0-9_]+$/.test(collation)) {
      throw new Error('Jeu de caractères ou collation invalide pour courses.id.')
    }

    await queryInterface.sequelize.query(
      `ALTER TABLE course_modules
       MODIFY course_id CHAR(36) CHARACTER SET ${characterSet} COLLATE ${collation} NOT NULL`,
    )
    await queryInterface.addConstraint('course_modules', {
      fields: ['course_id'],
      type: 'foreign key',
      name: 'course_modules_course_fk',
      references: { table: 'courses', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    })
    await queryInterface.addIndex('course_modules', ['course_id', 'position'], {
      name: 'course_modules_course_position_idx',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('course_modules')
  },
}
