'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('courses', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      title: { type: Sequelize.STRING(160), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      img: { type: Sequelize.STRING(255), allowNull: true },
      category: { type: Sequelize.STRING(100), allowNull: true },
      published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      
      created_by: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    
     
    })
    await queryInterface.addIndex('courses', ['created_by'], { name: 'courses_created_by_idx' })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('courses')
  },
}
