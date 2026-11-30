'use strict'

const MODULE_IDS = [
  'd1000000-0000-4000-8000-000000000001',
  'd1000000-0000-4000-8000-000000000002',
  'd1000000-0000-4000-8000-000000000003',
  'd1000000-0000-4000-8000-000000000004',
  'd1000000-0000-4000-8000-000000000005',
  'd1000000-0000-4000-8000-000000000006',
  'd1000000-0000-4000-8000-000000000007',
  'd1000000-0000-4000-8000-000000000008',
  'd1000000-0000-4000-8000-000000000009',
  'd1000000-0000-4000-8000-000000000010',
  'd1000000-0000-4000-8000-000000000011',
  'd1000000-0000-4000-8000-000000000012',
]

const LESSONS = [
  {
    id: 'd2000000-0000-4000-8000-000000000001',
    module_id: MODULE_IDS[0],
    title: 'Écrire une première page HTML',
    content: 'Découvrez la structure d’un document HTML et les balises de base.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000002',
    module_id: MODULE_IDS[0],
    title: 'Organiser le contenu avec les balises sémantiques',
    content: 'Utilisez les éléments sémantiques pour structurer le contenu d’une page.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000003',
    module_id: MODULE_IDS[1],
    title: 'Sélectionner et styliser des éléments',
    content: 'Découvrez les sélecteurs CSS et les principales propriétés de style.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000004',
    module_id: MODULE_IDS[1],
    title: 'Créer une mise en page responsive',
    content: 'Adaptez une interface à différentes tailles d’écran avec les media queries.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000005',
    module_id: MODULE_IDS[2],
    title: 'Initialiser un projet Node.js',
    content: 'Créez un projet et comprenez son fichier de configuration package.json.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000006',
    module_id: MODULE_IDS[2],
    title: 'Démarrer un serveur Express',
    content: 'Configurez Express et démarrez un serveur HTTP local.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000007',
    module_id: MODULE_IDS[3],
    title: 'Définir des routes et des méthodes HTTP',
    content: 'Associez des routes aux méthodes GET, POST, PATCH et DELETE.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000008',
    module_id: MODULE_IDS[3],
    title: 'Valider les données d’une requête',
    content: 'Vérifiez les données reçues avant de traiter une requête API.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000009',
    module_id: MODULE_IDS[4],
    title: 'Identifier les entités et leurs attributs',
    content: 'Transformez un besoin métier en entités et attributs de base de données.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000010',
    module_id: MODULE_IDS[4],
    title: 'Relier les tables avec des clés',
    content: 'Utilisez les clés primaires et étrangères pour représenter les relations.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000011',
    module_id: MODULE_IDS[5],
    title: 'Lire des données avec SELECT',
    content: 'Sélectionnez des colonnes et filtrez les résultats avec WHERE.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000012',
    module_id: MODULE_IDS[5],
    title: 'Insérer et modifier des données',
    content: 'Découvrez les opérations INSERT et UPDATE sur une table.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000013',
    module_id: MODULE_IDS[6],
    title: 'Définir son objectif et son message',
    content: 'Identifiez le public, l’objectif et l’idée principale de votre intervention.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000014',
    module_id: MODULE_IDS[6],
    title: 'Construire un plan clair',
    content: 'Organisez vos arguments autour d’une introduction, d’un développement et d’une conclusion.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000015',
    module_id: MODULE_IDS[7],
    title: 'Maîtriser sa voix et sa posture',
    content: 'Utilisez votre voix et votre langage corporel pour mieux transmettre votre message.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000016',
    module_id: MODULE_IDS[7],
    title: 'Répondre aux questions',
    content: 'Écoutez les questions et formulez des réponses précises.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000017',
    module_id: MODULE_IDS[8],
    title: 'Classer les pièces comptables',
    content: 'Organisez les justificatifs pour retrouver facilement les opérations.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000018',
    module_id: MODULE_IDS[8],
    title: 'Enregistrer les opérations courantes',
    content: 'Repérez les principales opérations et leur traitement comptable.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000019',
    module_id: MODULE_IDS[9],
    title: 'Comprendre le compte de résultat',
    content: 'Lisez les produits, les charges et le résultat de l’activité.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000020',
    module_id: MODULE_IDS[9],
    title: 'Suivre sa trésorerie',
    content: 'Anticipez les entrées et sorties de trésorerie de l’entreprise.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000021',
    module_id: MODULE_IDS[10],
    title: 'Choisir ses couleurs et typographies',
    content: 'Créez une palette et sélectionnez des caractères adaptés à votre marque.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000022',
    module_id: MODULE_IDS[10],
    title: 'Créer les premiers éléments graphiques',
    content: 'Déclinez les formes et signes visuels qui composent votre identité.',
    position: 2,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000023',
    module_id: MODULE_IDS[11],
    title: 'Préparer les supports numériques',
    content: 'Appliquez votre identité à votre site et à vos réseaux sociaux.',
    position: 1,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000024',
    module_id: MODULE_IDS[11],
    title: 'Organiser les fichiers de marque',
    content: 'Préparez des ressources cohérentes et faciles à réutiliser.',
    position: 2,
  },
]

module.exports = {
  async up(queryInterface) {
    const [modules] = await queryInterface.sequelize.query(
      'SELECT id FROM course_modules WHERE id IN (:ids)',
      { replacements: { ids: MODULE_IDS } },
    )
    const existingModuleIds = new Set(modules.map((courseModule) => courseModule.id))
    const missingModuleIds = MODULE_IDS.filter((id) => !existingModuleIds.has(id))
    if (missingModuleIds.length > 0) {
      throw new Error(`Modules de démonstration introuvables : ${missingModuleIds.join(', ')}`)
    }

    const [existingLessons] = await queryInterface.sequelize.query(
      'SELECT id FROM lessons WHERE id IN (:ids)',
      { replacements: { ids: LESSONS.map((lesson) => lesson.id) } },
    )
    const existingLessonIds = new Set(existingLessons.map((lesson) => lesson.id))
    const now = new Date()
    const lessons = LESSONS.filter((lesson) => !existingLessonIds.has(lesson.id)).map((lesson) => ({
      ...lesson,
      created_at: now,
      updated_at: now,
    }))

    if (lessons.length > 0) {
      await queryInterface.bulkInsert('lessons', lessons)
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('lessons', {
      id: LESSONS.map((lesson) => lesson.id),
    })
  },
}
