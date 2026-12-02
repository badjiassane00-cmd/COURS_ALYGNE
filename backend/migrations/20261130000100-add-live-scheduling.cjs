'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('live_sessions', 'status', {
      type: Sequelize.ENUM('scheduled', 'live', 'ended'),
      allowNull: false,
      defaultValue: 'live',
    })
    await queryInterface.changeColumn('live_sessions', 'room_url', {
      type: Sequelize.STRING(2048),
      allowNull: true,
    })
    await queryInterface.addColumn('live_sessions', 'scheduled_at', {
      type: Sequelize.DATE,
      allowNull: true,
    })
    await queryInterface.addIndex('live_sessions', ['status', 'scheduled_at'], {
      name: 'live_sessions_status_schedule_idx',
    })
  },

  async down(queryInterface, Sequelize) {
    const [rows] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) AS count FROM live_sessions WHERE status = 'scheduled' OR room_url IS NULL",
    )
    if (Number(rows[0]?.count ?? 0) > 0) {
      throw new Error('Terminez et supprimez les programmations annulées avant d’annuler cette migration.')
    }
    await queryInterface.removeIndex('live_sessions', 'live_sessions_status_schedule_idx')
    await queryInterface.removeColumn('live_sessions', 'scheduled_at')
    await queryInterface.changeColumn('live_sessions', 'room_url', {
      type: Sequelize.STRING(2048),
      allowNull: false,
    })
    await queryInterface.changeColumn('live_sessions', 'status', {
      type: Sequelize.ENUM('live', 'ended'),
      allowNull: false,
      defaultValue: 'live',
    })
  },
}
