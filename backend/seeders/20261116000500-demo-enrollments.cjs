'use strict'

const COURSE_IDS = [
  'c0000000-0000-4000-8000-000000000001',
  'c0000000-0000-4000-8000-000000000002',
  'c0000000-0000-4000-8000-000000000004',
  'c0000000-0000-4000-8000-000000000005',
  'c0000000-0000-4000-8000-000000000006',
]

const ENROLLMENTS = [
  {
    id: 'e1000000-0000-4000-8000-000000000001',
    course_id: COURSE_IDS[0],
    learner_email: 'learner@cours-alygne.test',
  },
  {
    id: 'e1000000-0000-4000-8000-000000000002',
    course_id: COURSE_IDS[1],
    learner_email: 'learner@cours-alygne.test',
  },
  { id: 'e1000000-0000-4000-8000-000000000003', course_id: COURSE_IDS[0], learner_email: 'learner2@cours-alygne.test' },
  { id: 'e1000000-0000-4000-8000-000000000004', course_id: COURSE_IDS[2], learner_email: 'learner2@cours-alygne.test' },
  { id: 'e1000000-0000-4000-8000-000000000005', course_id: COURSE_IDS[1], learner_email: 'learner3@cours-alygne.test' },
  { id: 'e1000000-0000-4000-8000-000000000006', course_id: COURSE_IDS[3], learner_email: 'learner3@cours-alygne.test' },
  { id: 'e1000000-0000-4000-8000-000000000007', course_id: COURSE_IDS[4], learner_email: 'learner4@cours-alygne.test' },
  { id: 'e1000000-0000-4000-8000-000000000008', course_id: COURSE_IDS[0], learner_email: 'learner4@cours-alygne.test' },
  { id: 'e1000000-0000-4000-8000-000000000009', course_id: COURSE_IDS[2], learner_email: 'learner5@cours-alygne.test' },
  { id: 'e1000000-0000-4000-8000-000000000010', course_id: COURSE_IDS[4], learner_email: 'learner5@cours-alygne.test' },
]

module.exports = {
  async up(queryInterface) {
    const [learners] = await queryInterface.sequelize.query(
      'SELECT id, email FROM users WHERE email IN (:emails) AND role = :role AND is_active = 1',
      {
        replacements: {
          emails: [...new Set(ENROLLMENTS.map((enrollment) => enrollment.learner_email))],
          role: 'learner',
        },
      },
    )
    const learnerIds = new Map(learners.map((learner) => [learner.email, learner.id]))
    for (const email of [...new Set(ENROLLMENTS.map((enrollment) => enrollment.learner_email))]) {
      if (!learnerIds.has(email)) {
        throw new Error(`L’apprenant de démonstration ${email} est introuvable ou inactif.`)
      }
    }

    const [courses] = await queryInterface.sequelize.query(
      `SELECT id FROM courses
       WHERE id IN (:ids) AND published = 1 AND deleted_at IS NULL`,
      { replacements: { ids: COURSE_IDS } },
    )
    const existingCourseIds = new Set(courses.map((course) => course.id))
    const missingCourseIds = COURSE_IDS.filter((id) => !existingCourseIds.has(id))
    if (missingCourseIds.length > 0) {
      throw new Error(
        `Cours publiés de démonstration introuvables : ${missingCourseIds.join(', ')}`,
      )
    }

    const [existingEnrollments] = await queryInterface.sequelize.query(
      `SELECT learner_id, course_id FROM enrollments
       WHERE learner_id IN (:learnerIds) AND course_id IN (:ids)`,
      { replacements: { learnerIds: [...learnerIds.values()], ids: COURSE_IDS } },
    )
    const enrolledCourseIds = new Set(
      existingEnrollments.map((enrollment) => `${enrollment.learner_id}:${enrollment.course_id}`),
    )
    const now = new Date()
    const enrollments = ENROLLMENTS.filter(
      (enrollment) =>
        !enrolledCourseIds.has(`${learnerIds.get(enrollment.learner_email)}:${enrollment.course_id}`),
    ).map((enrollment) => ({
      id: enrollment.id,
      course_id: enrollment.course_id,
      learner_id: learnerIds.get(enrollment.learner_email),
      enrolled_at: now,
      created_at: now,
      updated_at: now,
    }))

    if (enrollments.length > 0) {
      await queryInterface.bulkInsert('enrollments', enrollments)
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('enrollments', {
      id: ENROLLMENTS.map((enrollment) => enrollment.id),
    })
  },
}
