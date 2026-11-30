'use strict'

const COURSE_IDS = [
  'c0000000-0000-4000-8000-000000000001',
  'c0000000-0000-4000-8000-000000000002',
  'c0000000-0000-4000-8000-000000000003',
  'c0000000-0000-4000-8000-000000000004',
  'c0000000-0000-4000-8000-000000000005',
  'c0000000-0000-4000-8000-000000000006',
]

const MODULES = [
  {
    id: 'd1000000-0000-4000-8000-000000000001',
    course_id: COURSE_IDS[0],
    title: 'Les fondamentaux du HTML',
    description: 'Structurez une page web avec les éléments HTML essentiels.',
    position: 1,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000002',
    course_id: COURSE_IDS[0],
    title: 'Mise en forme avec CSS',
    description: 'Appliquez des styles et construisez une mise en page responsive.',
    position: 2,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000003',
    course_id: COURSE_IDS[1],
    title: 'Préparer une API Node.js',
    description: 'Initialisez un serveur et organisez votre application.',
    position: 1,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000004',
    course_id: COURSE_IDS[1],
    title: 'Construire des routes REST',
    description: 'Exposez des ressources et gérez les requêtes HTTP.',
    position: 2,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000005',
    course_id: COURSE_IDS[2],
    title: 'Modéliser une base relationnelle',
    description: 'Identifiez les tables, les clés et les relations.',
    position: 1,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000006',
    course_id: COURSE_IDS[2],
    title: 'Interroger les données en SQL',
    description: 'Récupérez et modifiez des données avec des requêtes SQL.',
    position: 2,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000007',
    course_id: COURSE_IDS[3],
    title: 'Préparer son intervention',
    description: 'Clarifiez votre message et structurez votre présentation.',
    position: 1,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000008',
    course_id: COURSE_IDS[3],
    title: 'Captiver son auditoire',
    description: 'Travaillez votre voix, votre posture et vos interactions.',
    position: 2,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000009',
    course_id: COURSE_IDS[4],
    title: 'Suivre ses recettes et dépenses',
    description: 'Organisez les pièces et opérations courantes d’une entreprise.',
    position: 1,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000010',
    course_id: COURSE_IDS[4],
    title: 'Lire ses indicateurs financiers',
    description: 'Comprenez les principaux états et indicateurs de gestion.',
    position: 2,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000011',
    course_id: COURSE_IDS[5],
    title: 'Définir une direction artistique',
    description: 'Choisissez les couleurs, formes et références de votre marque.',
    position: 1,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000012',
    course_id: COURSE_IDS[5],
    title: 'Décliner son identité visuelle',
    description: 'Appliquez votre identité aux principaux supports de communication.',
    position: 2,
  },
]

module.exports = {
  async up(queryInterface) {
    const [courses] = await queryInterface.sequelize.query(
      'SELECT id FROM courses WHERE id IN (:ids)',
      { replacements: { ids: COURSE_IDS } },
    )
    const existingCourseIds = new Set(courses.map((course) => course.id))
    const missingCourseIds = COURSE_IDS.filter((id) => !existingCourseIds.has(id))
    if (missingCourseIds.length > 0) {
      throw new Error(`Cours de démonstration introuvables : ${missingCourseIds.join(', ')}`)
    }

    const [existingModules] = await queryInterface.sequelize.query(
      'SELECT id FROM course_modules WHERE id IN (:ids)',
      { replacements: { ids: MODULES.map((courseModule) => courseModule.id) } },
    )
    const existingModuleIds = new Set(existingModules.map((courseModule) => courseModule.id))
    const now = new Date()
    const modules = MODULES.filter((courseModule) => !existingModuleIds.has(courseModule.id)).map(
      (courseModule) => ({
        ...courseModule,
        created_at: now,
        updated_at: now,
      }),
    )

    if (modules.length > 0) {
      await queryInterface.bulkInsert('course_modules', modules)
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('course_modules', {
      id: MODULES.map((courseModule) => courseModule.id),
    })
  },
}
