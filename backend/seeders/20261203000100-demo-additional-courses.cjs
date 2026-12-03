'use strict'

const COURSES = [
  {
    title: 'Maîtriser Git et GitHub', category: 'Développement web', teacher: 0,
    description: 'Apprenez à suivre les changements de votre code et à collaborer sur des projets.',
    img: 'https://i.pinimg.com/1200x/c0/66/ab/c066ab08b04ace2b5fc8241c6bc8887a.jpg',
    modules: [
      { title: 'Les bases du versionnement', description: 'Créez un dépôt et enregistrez les étapes de votre travail.', lessons: [
        ['Créer un dépôt Git', 'Initialisez un dépôt, repérez les fichiers suivis et configurez votre identité Git.'],
        ['Enregistrer ses modifications', 'Utilisez git status, git add et git commit pour garder un historique clair.'],
      ] },
      { title: 'Collaborer avec GitHub', description: 'Partagez votre projet et échangez des changements avec une équipe.', lessons: [
        ['Relier un dépôt distant', 'Associez votre dépôt local à GitHub et publiez vos premiers commits.'],
        ['Créer une branche et une pull request', 'Préparez une modification isolée et demandez une relecture avant de la fusionner.'],
      ] },
    ],
  },
  {
    title: 'JavaScript pour aller plus loin', category: 'Développement web', teacher: 0,
    description: 'Approfondissez les fonctions, les objets et la programmation asynchrone en JavaScript.',
    img: 'https://i.pinimg.com/736x/6d/60/ec/6d60ecf9ab52a54117a67e91b555482a.jpg',
    modules: [
      { title: 'Fonctions et données', description: 'Organisez votre code avec des fonctions réutilisables et des objets.', lessons: [
        ['Écrire des fonctions réutilisables', 'Utilisez les paramètres, les valeurs de retour et les fonctions fléchées.'],
        ['Manipuler tableaux et objets', 'Parcourez et transformez des collections avec map, filter et reduce.'],
      ] },
      { title: 'Asynchronisme en pratique', description: 'Gérez les opérations qui se terminent après un délai.', lessons: [
        ['Comprendre les promesses', 'Représentez le résultat futur d’une opération avec les états d’une promesse.'],
        ['Utiliser async et await', 'Écrivez du code asynchrone lisible et traitez les erreurs avec try et catch.'],
      ] },
    ],
  },
  {
    title: 'Créer des interfaces avec React', category: 'Développement web', teacher: 0,
    description: 'Construisez une interface web interactive à partir de composants React.',
    img: 'https://i.pinimg.com/736x/2b/ee/11/2bee11a830bacc5ae9006df56b20c33a.jpg',
    modules: [
      { title: 'Découvrir les composants', description: 'Découpez une interface en éléments réutilisables.', lessons: [
        ['Créer son premier composant', 'Structurez un composant avec JSX et affichez-le dans une page.'],
        ['Transmettre des propriétés', 'Personnalisez un composant et réutilisez-le grâce aux props.'],
      ] },
      { title: 'Gérer les interactions', description: 'Réagissez aux actions et mettez à jour l’interface.', lessons: [
        ['Ajouter un état local', 'Utilisez useState pour conserver et modifier une valeur dans un composant.'],
        ['Gérer les événements et les formulaires', 'Traitez les clics et les saisies sans recharger la page.'],
      ] },
    ],
  },
  {
    title: 'Premiers pas avec Python', category: 'Programmation', teacher: 1,
    description: 'Découvrez les bases de Python et écrivez vos premiers petits programmes.',
    img: 'https://i.pinimg.com/736x/2a/29/b4/2a29b417adc867187681ba6b807ed31c.jpg',
    modules: [
      { title: 'Syntaxe et variables', description: 'Découvrez les instructions fondamentales du langage.', lessons: [
        ['Afficher du texte et des nombres', 'Utilisez print et les principaux types de données de Python.'],
        ['Stocker des valeurs', 'Créez des variables et convertissez des valeurs entre types.'],
      ] },
      { title: 'Conditions et répétitions', description: 'Faites prendre des décisions à un programme.', lessons: [
        ['Écrire des conditions', 'Orientez le programme à l’aide de if, elif et else.'],
        ['Répéter des instructions', 'Parcourez une séquence avec for et répétez une action avec while.'],
      ] },
    ],
  },
  {
    title: 'Analyser des données avec Python', category: 'Données', teacher: 1,
    description: 'Importez, explorez et présentez des données avec des outils Python accessibles.',
    img: 'https://i.pinimg.com/736x/82/5f/fe/825ffe6dcdfa006e6b172d9d1036c3a0.jpg',
    modules: [
      { title: 'Préparer un jeu de données', description: 'Chargez un tableau et vérifiez sa structure.', lessons: [
        ['Lire un fichier CSV', 'Importez un fichier tabulaire et identifiez les lignes et les colonnes.'],
        ['Repérer les valeurs manquantes', 'Examinez la qualité des données et choisissez une stratégie de traitement.'],
      ] },
      { title: 'Explorer et présenter les résultats', description: 'Résumez les données et communiquez des observations.', lessons: [
        ['Calculer des indicateurs simples', 'Comparez des catégories à l’aide de sommes, moyennes et décomptes.'],
        ['Créer un graphique lisible', 'Choisissez un graphique adapté et ajoutez un titre et des légendes.'],
      ] },
    ],
  },
  {
    title: 'Excel pour organiser son activité', category: 'Bureautique', teacher: 1,
    description: 'Utilisez les formules et les tableaux pour mieux suivre vos informations.',
    img: 'https://i.pinimg.com/736x/3f/fa/bc/3ffabc40ca7744b4bec65b72cf7c2fef.jpg',
    modules: [
      { title: 'Structurer une feuille de calcul', description: 'Présentez les données de manière claire et cohérente.', lessons: [
        ['Organiser les colonnes et les lignes', 'Construisez un tableau avec des en-têtes et des formats adaptés.'],
        ['Trier et filtrer une liste', 'Retrouvez rapidement des informations dans un tableau.'],
      ] },
      { title: 'Formules et synthèses', description: 'Automatisez des calculs et résumez un ensemble de données.', lessons: [
        ['Utiliser les fonctions courantes', 'Calculez un total, une moyenne et un résultat conditionnel.'],
        ['Créer un tableau de synthèse', 'Regroupez les résultats et vérifiez les chiffres présentés.'],
      ] },
    ],
  },
  {
    title: 'Les bons réflexes en cybersécurité', category: 'Numérique', teacher: 2,
    description: 'Protégez vos comptes et vos appareils grâce à des habitudes numériques simples.',
    img: 'https://i.pinimg.com/1200x/e6/ec/86/e6ec86d140147e8dc72514dbd2af546f.jpg',
    modules: [
      { title: 'Protéger ses comptes', description: 'Renforcez la sécurité de vos accès en ligne.', lessons: [
        ['Créer des mots de passe robustes', 'Choisissez des mots de passe uniques et découvrez l’intérêt d’un gestionnaire.'],
        ['Activer la double authentification', 'Ajoutez une étape de vérification à la connexion à vos comptes.'],
      ] },
      { title: 'Identifier les risques courants', description: 'Apprenez à reconnaître les messages et liens suspects.', lessons: [
        ['Repérer une tentative d’hameçonnage', 'Vérifiez l’expéditeur, les liens et les demandes inhabituelles avant d’agir.'],
        ['Mettre à jour ses appareils', 'Comprenez pourquoi les mises à jour corrigent des failles de sécurité.'],
      ] },
    ],
  },
  {
    title: 'Concevoir une expérience utilisateur', category: 'Design', teacher: 2,
    description: 'Apprenez à comprendre les besoins et à concevoir des parcours numériques clairs.',
    img: 'https://i.pinimg.com/1200x/3a/c8/8c/3ac88c16d40379b8eab57a8fe0b11ef1.jpg',
    modules: [
      { title: 'Comprendre les utilisateurs', description: 'Définissez à qui s’adresse votre produit et ce qu’il doit résoudre.', lessons: [
        ['Formuler un besoin utilisateur', 'Décrivez un objectif du point de vue de la personne qui utilisera le produit.'],
        ['Organiser les contenus', 'Classez les informations pour faciliter leur compréhension et leur accès.'],
      ] },
      { title: 'Dessiner et évaluer un parcours', description: 'Testez les premières idées avant de les développer.', lessons: [
        ['Créer un wireframe simple', 'Représentez les zones principales d’un écran sans vous perdre dans les détails visuels.'],
        ['Recueillir des retours utiles', 'Observez une personne tester un parcours et notez les points de confusion.'],
      ] },
    ],
  },
  {
    title: 'Développer sa présence sur les réseaux sociaux', category: 'Communication', teacher: 2,
    description: 'Planifiez des contenus utiles et cohérents pour faire connaître une activité.',
    img: 'https://i.pinimg.com/1200x/da/8a/eb/da8aeb96adcfe7bb9338e738e4bc7a35.jpg',
    modules: [
      { title: 'Définir sa ligne éditoriale', description: 'Choisissez vos objectifs, votre public et vos sujets.', lessons: [
        ['Identifier son public', 'Décrivez les personnes que vous souhaitez aider ou informer.'],
        ['Choisir ses thèmes de contenu', 'Reliez vos sujets aux besoins de votre public et à vos objectifs.'],
      ] },
      { title: 'Planifier et évaluer ses publications', description: 'Organisez la production et apprenez de vos résultats.', lessons: [
        ['Construire un calendrier éditorial', 'Équilibrez les formats et préparez vos publications à l’avance.'],
        ['Lire les statistiques de base', 'Interprétez la portée et les interactions pour améliorer les prochains contenus.'],
      ] },
    ],
  },
  {
    title: 'Gérer un projet avec la méthode agile', category: 'Gestion de projet', teacher: 0,
    description: 'Organisez le travail d’équipe en étapes courtes et améliorez le projet avec des retours réguliers.',
    img: 'https://i.pinimg.com/1200x/8b/85/67/8b8567c9f92c17cb7e616801321e406d.jpg',
    modules: [
      { title: 'Préparer le travail d’équipe', description: 'Définissez un objectif commun et découpez le travail.', lessons: [
        ['Rédiger un objectif de projet', 'Formulez le résultat attendu et les personnes auxquelles il sera utile.'],
        ['Découper le travail en tâches', 'Transformez un objectif en tâches compréhensibles et réalisables.'],
      ] },
      { title: 'Suivre une itération', description: 'Planifiez, partagez les avancées et adaptez les priorités.', lessons: [
        ['Organiser une courte période de travail', 'Choisissez un petit objectif d’équipe et estimez les tâches prioritaires.'],
        ['Faire un bilan et ajuster', 'Partagez les résultats, les difficultés et les prochaines améliorations.'],
      ] },
    ],
  },
]

const COURSE_IDS = COURSES.map((_, index) => `c0000000-0000-4000-8000-${String(index + 7).padStart(12, '0')}`)
const MODULES = COURSES.flatMap((course, courseIndex) => course.modules.map((module, moduleIndex) => ({
  id: `d1000000-0000-4000-8000-${String(courseIndex * 2 + moduleIndex + 13).padStart(12, '0')}`,
  course_id: COURSE_IDS[courseIndex],
  title: module.title,
  description: module.description,
  position: moduleIndex + 1,
  lessons: module.lessons,
})))
const LESSONS = MODULES.flatMap((module, moduleIndex) => module.lessons.map(([title, content], lessonIndex) => ({
  id: `d2000000-0000-4000-8000-${String(moduleIndex * 2 + lessonIndex + 25).padStart(12, '0')}`,
  module_id: module.id,
  title,
  content,
  position: lessonIndex + 1,
})))

async function insertMissing(queryInterface, table, rows) {
  const ids = rows.map((row) => row.id)
  const [existing] = await queryInterface.sequelize.query(
    `SELECT id FROM ${table} WHERE id IN (:ids)`,
    { replacements: { ids } },
  )
  const existingIds = new Set(existing.map((row) => row.id))
  const now = new Date()
  const missingRows = rows
    .filter((row) => !existingIds.has(row.id))
    .map(({ lessons, ...row }) => ({ ...row, created_at: now, updated_at: now }))

  if (missingRows.length > 0) await queryInterface.bulkInsert(table, missingRows)
}

module.exports = {
  async up(queryInterface) {
    const [teachers] = await queryInterface.sequelize.query(
      'SELECT id, email FROM users WHERE email IN (:emails) AND role = :role',
      {
        replacements: {
          emails: ['teacher@cours-alygne.test', 'teacher2@cours-alygne.test', 'teacher3@cours-alygne.test'],
          role: 'teacher',
        },
      },
    )
    const teacherIds = new Map(teachers.map((teacher) => [teacher.email, teacher.id]))
    const teacherEmails = ['teacher@cours-alygne.test', 'teacher2@cours-alygne.test', 'teacher3@cours-alygne.test']
    const missingTeachers = teacherEmails.filter((email) => !teacherIds.has(email))
    if (missingTeachers.length > 0) throw new Error(`Professeurs de démonstration introuvables : ${missingTeachers.join(', ')}`)

    const courses = COURSES.map((course, index) => ({
      id: COURSE_IDS[index],
      title: course.title,
      description: course.description,
      category: course.category,
      published: true,
      img: course.img,
      created_by: teacherIds.get(teacherEmails[course.teacher]),
    }))
    await insertMissing(queryInterface, 'courses', courses)
    for (const course of courses) {
      await queryInterface.bulkUpdate('courses', { img: course.img }, { id: course.id })
    }
    await insertMissing(queryInterface, 'course_modules', MODULES)
    await insertMissing(queryInterface, 'lessons', LESSONS)
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('lessons', { id: LESSONS.map((lesson) => lesson.id) })
    await queryInterface.bulkDelete('course_modules', { id: MODULES.map((module) => module.id) })
    await queryInterface.bulkDelete('courses', { id: COURSE_IDS })
  },
}
