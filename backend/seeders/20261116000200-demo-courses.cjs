'use strict'

const COURSE_IDS = [
  'c0000000-0000-4000-8000-000000000001',
  'c0000000-0000-4000-8000-000000000002',
  'c0000000-0000-4000-8000-000000000003',
  'c0000000-0000-4000-8000-000000000004',
  'c0000000-0000-4000-8000-000000000005',
  'c0000000-0000-4000-8000-000000000006',
]

const COURSE_IMAGES = [
  'https://i.pinimg.com/736x/f5/e8/72/f5e87230f73c9811d9f9a69feb392b5a.jpg',
  'https://i.pinimg.com/736x/8a/6e/a6/8a6ea6427db14dcc433a8156421ae532.jpg',
  'https://i.pinimg.com/1200x/04/a1/c9/04a1c96f83125ba7334e6d42bcd73490.jpg',
  'https://i.pinimg.com/1200x/ac/70/5e/ac705e0580b37f05c927dea9dfa6f3d2.jpg',
  'https://i.pinimg.com/1200x/c7/31/04/c7310410e1651b00d9baf35bbdf19617.jpg',
  'https://i.pinimg.com/736x/36/f5/d0/36f5d0140daa18ab62d3bb32e412ab55.jpg',
]

const PREVIOUS_COURSE_IMAGES = [
  '/images/courses/developpement-web.svg',
  '/images/courses/api-node.svg',
  '/images/courses/bases-de-donnees.svg',
  '/images/courses/prise-de-parole.svg',
  '/images/courses/comptabilite.svg',
  '/images/courses/identite-visuelle.svg',
]

module.exports = {
  async up(queryInterface) {
    const [teachers] = await queryInterface.sequelize.query(
      'SELECT id, email FROM users WHERE email IN (:emails) AND role = :role',
      {
        replacements: {
          emails: [
            'teacher@cours-alygne.test',
            'teacher2@cours-alygne.test',
            'teacher3@cours-alygne.test',
          ],
          role: 'teacher',
        },
      },
    )

    const teacherIds = new Map(teachers.map((teacher) => [teacher.email, teacher.id]))
    for (const email of [
      'teacher@cours-alygne.test',
      'teacher2@cours-alygne.test',
      'teacher3@cours-alygne.test',
    ]) {
      if (!teacherIds.has(email)) {
        throw new Error(`Le professeur de démonstration ${email} est introuvable.`)
      }
    }

    const [existingCourses] = await queryInterface.sequelize.query(
      'SELECT id, img FROM courses WHERE id IN (:ids)',
      { replacements: { ids: COURSE_IDS } },
    )
    const existingById = new Map(existingCourses.map((course) => [course.id, course]))
    const existingIds = new Set(existingById.keys())
    const now = new Date()
    const courses = [
      {
        id: COURSE_IDS[0],
        img: COURSE_IMAGES[0],
        title: 'Introduction au développement web',
        description: 'Les bases du HTML, du CSS et du JavaScript.',
        category: 'Développement web',
        published: true,
        teacherEmail: 'teacher@cours-alygne.test',
      },
      {
        id: COURSE_IDS[1],
        img: COURSE_IMAGES[1],
        title: 'Créer une API avec Node.js',
        description: 'Concevoir des API REST avec Node.js et Express.',
        category: 'Backend',
        published: true,
        teacherEmail: 'teacher@cours-alygne.test',
      },
      {
        id: COURSE_IDS[2],
        img: COURSE_IMAGES[2],
        title: 'Découvrir les bases de données',
        description: 'Une introduction à la modélisation et aux requêtes SQL.',
        category: 'Bases de données',
        published: false,
      },
      {
        id: COURSE_IDS[3],
        img: COURSE_IMAGES[3],
        title: 'Prendre la parole en public',
        description: 'Préparez vos interventions et gagnez en aisance à l’oral.',
        category: 'Communication',
        published: true,
        teacherEmail: 'teacher2@cours-alygne.test',
      },
      {
        id: COURSE_IDS[4],
        img: COURSE_IMAGES[4],
        title: 'Comptabilité pour entrepreneurs',
        description: 'Comprenez les bases comptables utiles au pilotage d’une activité.',
        category: 'Gestion',
        published: true,
        teacherEmail: 'teacher2@cours-alygne.test',
      },
      {
        id: COURSE_IDS[5],
        img: COURSE_IMAGES[5],
        title: 'Créer une identité visuelle',
        description: 'Construisez une identité graphique cohérente pour votre projet.',
        category: 'Design',
        published: true,
        teacherEmail: 'teacher3@cours-alygne.test',
      },
    ]
      .filter((course) => !existingIds.has(course.id))
      .map((course) => ({
        id: course.id,
        img: course.img,
        title: course.title,
        description: course.description,
        category: course.category,
        published: course.published,
        created_by: teacherIds.get(course.teacherEmail || 'teacher@cours-alygne.test'),
        created_at: now,
        updated_at: now,
      }))

    if (courses.length > 0) {
      await queryInterface.bulkInsert('courses', courses)
    }

    for (const [index, id] of COURSE_IDS.entries()) {
      const course = { id, img: COURSE_IMAGES[index] }
      const currentImage = existingById.get(course.id)?.img
      if (
        existingById.has(course.id) &&
        (!currentImage || currentImage === PREVIOUS_COURSE_IMAGES[index])
      ) {
        await queryInterface.bulkUpdate(
          'courses',
          { img: course.img },
          { id: course.id, img: currentImage ?? null },
        )
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('courses', { id: COURSE_IDS })
  },
}
