'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('lessons', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      module_id: { type: Sequelize.UUID, allowNull: false },
      title: { type: Sequelize.STRING(160), allowNull: false },
      content: { type: Sequelize.TEXT, allowNull: true },
      position: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    const [moduleIdColumns] = await queryInterface.sequelize.query(
      `SELECT CHARACTER_SET_NAME, COLLATION_NAME
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'course_modules'
         AND COLUMN_NAME = 'id'`,
    )
    if (moduleIdColumns.length !== 1) {
      throw new Error('Impossible de trouver la colonne course_modules.id.')
    }

    const { CHARACTER_SET_NAME: characterSet, COLLATION_NAME: collation } = moduleIdColumns[0]
    if (!/^[a-zA-Z0-9_]+$/.test(characterSet) || !/^[a-zA-Z0-9_]+$/.test(collation)) {
      throw new Error('Jeu de caractères ou collation invalide pour course_modules.id.')
    }

    await queryInterface.sequelize.query(
      `ALTER TABLE lessons
       MODIFY module_id CHAR(36) CHARACTER SET ${characterSet} COLLATE ${collation} NOT NULL`,
    )
    await queryInterface.addConstraint('lessons', {
      fields: ['module_id'],
      type: 'foreign key',
      name: 'lessons_module_fk',
      references: { table: 'course_modules', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    })
    await queryInterface.addIndex('lessons', ['module_id', 'position'], {
      name: 'lessons_module_position_idx',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('lessons')
  },
}
