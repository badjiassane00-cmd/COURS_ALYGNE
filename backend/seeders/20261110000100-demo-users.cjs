'use strict'

const bcrypt = require('bcryptjs')
const { randomUUID } = require('node:crypto')

const USERS = [
  { name: 'Professeur Démo', email: 'teacher@cours-alygne.test', role: 'teacher' },
  { name: 'Aminata Ndiaye', email: 'teacher2@cours-alygne.test', role: 'teacher' },
  { name: 'Mamadou Diop', email: 'teacher3@cours-alygne.test', role: 'teacher' },
  { name: 'Apprenant Démo', email: 'learner@cours-alygne.test', role: 'learner' },
  { name: 'Aïssatou Fall', email: 'learner2@cours-alygne.test', role: 'learner' },
  { name: 'Ousmane Ba', email: 'learner3@cours-alygne.test', role: 'learner' },
  { name: 'Fatou Sarr', email: 'learner4@cours-alygne.test', role: 'learner' },
  { name: 'Ibrahima Kane', email: 'learner5@cours-alygne.test', role: 'learner' },
]

module.exports = {
  async up(queryInterface) {
    const now = new Date()
    const passwordHash = await bcrypt.hash('Password123!', 12)
    const [existingUsers] = await queryInterface.sequelize.query(
      'SELECT email FROM users WHERE email IN (:emails)',
      {
        replacements: {
          emails: [
            'admin@cours-alygne.test',
            ...USERS.map((user) => user.email),
          ],
        },
      },
    )
    const existingEmails = new Set(existingUsers.map((user) => user.email))
    const users = [
      {
        name: 'Administrateur Démo',
        email: 'admin@cours-alygne.test',
        role: 'admin',
      },
      ...USERS,
    ]
      .filter((user) => !existingEmails.has(user.email))
      .map((user) => ({
        id: randomUUID(),
        ...user,
        password_hash: passwordHash,
        is_active: true,
        email_verified_at: now,
        auth_version: 1,
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: null,
        password_changed_at: null,
        created_at: now,
        updated_at: now,
      }))

    if (users.length > 0) await queryInterface.bulkInsert('users', users)
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', {
      email: ['admin@cours-alygne.test', ...USERS.map((user) => user.email)],
    })
  },
}
