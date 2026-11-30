const json = (schema: unknown) => ({
  content: { 'application/json': { schema } },
})

const body = (schema: string) => ({
  required: true,
  ...json({ $ref: `#/components/schemas/${schema}` }),
})

const error = (description: string) => ({
  description,
  ...json({ $ref: '#/components/schemas/ApiError' }),
})

const secured = { security: [{ bearerAuth: [] }] }

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'Cours-Alygne — Auth API',
    version: '1.0.0',
    description:
      'Socle pédagogique complet : comptes, JWT, sessions, vérification email, récupération du mot de passe et RBAC.',
  },
  servers: [{ url: 'http://localhost:3000/api', description: 'Développement local' }],
  tags: [
    { name: 'System' },
    { name: 'Authentication' },
    { name: 'Profile' },
    { name: 'Sessions' },
    { name: 'Users administration' },
    { name: 'Courses' },
    { name: 'Enrollments' },
    { name: 'Progress' },
    { name: 'Authorization demos' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      ApiError: {
        type: 'object',
        required: ['success', 'error', 'request_id'],
        properties: {
          success: { type: 'boolean', const: false },
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string' },
              details: {},
            },
          },
          request_id: { type: 'string', format: 'uuid' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
          is_active: { type: 'boolean' },
          email_verified: { type: 'boolean' },
          email_verified_at: { type: ['string', 'null'], format: 'date-time' },
          last_login_at: { type: ['string', 'null'], format: 'date-time' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      TokenPair: {
        type: 'object',
        properties: {
          access_token: { type: 'string' },
          refresh_token: { type: 'string' },
          token_type: { type: 'string', const: 'Bearer' },
          expires_in: { type: 'integer', example: 900 },
          session_id: { type: 'string', format: 'uuid' },
        },
      },
      Session: {
        type: 'object',
        properties: {
          session_id: { type: 'string', format: 'uuid' },
          ip_address: { type: ['string', 'null'] },
          user_agent: { type: ['string', 'null'] },
          last_used_at: { type: 'string', format: 'date-time' },
          expires_at: { type: 'string', format: 'date-time' },
          is_current: { type: 'boolean' },
        },
      },
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password', 'password_confirmation'],
        properties: {
          name: { type: 'string', example: 'Awa Ndiaye' },
          email: { type: 'string', format: 'email', example: 'awa@example.com' },
          password: { type: 'string', format: 'password', example: 'Secret123!' },
          password_confirmation: {
            type: 'string',
            format: 'password',
            example: 'Secret123!',
          },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example :"admin@cours-alygne.test" },
          password: { type: 'string', format: 'password', example : "Password123!" },
        },
      },
      RefreshInput: {
        type: 'object',
        required: ['refresh_token'],
        properties: { refresh_token: { type: 'string' } },
      },
      ForgotPasswordInput: {
        type: 'object',
        required: ['email'],
        properties: { email: { type: 'string', format: 'email' } },
      },
      ResetPasswordInput: {
        type: 'object',
        required: ['token', 'password', 'password_confirmation'],
        properties: {
          token: { type: 'string' },
          password: { type: 'string', format: 'password' },
          password_confirmation: { type: 'string', format: 'password' },
        },
      },
      VerifyEmailInput: {
        type: 'object',
        required: ['token'],
        properties: { token: { type: 'string' } },
      },
      UpdateProfileInput: {
        type: 'object',
        required: ['name'],
        properties: { name: { type: 'string' } },
      },
      ChangePasswordInput: {
        type: 'object',
        required: ['current_password', 'password', 'password_confirmation'],
        properties: {
          current_password: { type: 'string', format: 'password' },
          password: { type: 'string', format: 'password' },
          password_confirmation: { type: 'string', format: 'password' },
        },
      },
      ChangeEmailInput: {
        type: 'object',
        required: ['email', 'current_password'],
        properties: {
          email: { type: 'string', format: 'email' },
          current_password: { type: 'string', format: 'password' },
        },
      },
      DeactivateAccountInput: {
        type: 'object',
        required: ['current_password', 'confirmation'],
        properties: {
          current_password: { type: 'string', format: 'password' },
          confirmation: { type: 'string', const: 'DESACTIVER' },
        },
      },
      UpdateUserRoleInput: {
        type: 'object',
        required: ['role'],
        properties: {
          role: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
        },
      },
      UpdateUserActiveInput: {
        type: 'object',
        required: ['is_active'],
        properties: {
          is_active: { type: 'boolean' },
        },
      },
      CreateUserInput: {
        allOf: [
          { $ref: '#/components/schemas/RegisterInput' },
          {
            type: 'object',
            required: ['role'],
            properties: {
              role: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
              is_active: { type: 'boolean', default: true },
              email_verified: { type: 'boolean', default: false },
            },
          },
        ],
      },
      CreateCourseInput: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', minLength: 2, maxLength: 160 },
          description: { type: ['string', 'null'], maxLength: 10000 },
        },
      },
      UpdateCourseInput: {
        type: 'object',
        minProperties: 1,
        properties: {
          title: { type: 'string', minLength: 2, maxLength: 160 },
          description: { type: ['string', 'null'], maxLength: 10000 },
          imgUrl: { type: ['string', 'null'], maxLength: 255 },
          category: { type: ['string', 'null'], maxLength: 100 },
          published: { type: 'boolean' },
        },
      },
      CreateCourseModuleInput: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', minLength: 2, maxLength: 160 },
          description: { type: ['string', 'null'], maxLength: 10000 },
          position: { type: 'integer', minimum: 0 },
        },
      },
      CreateLessonInput: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', minLength: 2, maxLength: 160 },
          content: { type: ['string', 'null'], maxLength: 50000 },
          position: { type: 'integer', minimum: 0 },
        },
      },
      EnrollLearnerInput: {
        type: 'object',
        required: ['learner_id'],
        properties: {
          learner_id: { type: 'string', format: 'uuid' },
        },
      },
      UpdateLessonProgressInput: {
        type: 'object',
        required: ['progress_percent'],
        properties: {
          progress_percent: { type: 'integer', minimum: 0, maximum: 100 },
        },
      },
      Enrollment: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          course_id: { type: 'string', format: 'uuid' },
          learner_id: { type: 'string', format: 'uuid' },
          enrolled_at: { type: 'string', format: 'date-time' },
        },
      },
      LessonProgress: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          enrollment_id: { type: 'string', format: 'uuid' },
          lesson_id: { type: 'string', format: 'uuid' },
          progress_percent: { type: 'integer', minimum: 0, maximum: 100 },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      Course: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          title: { type: 'string' },
          description: { type: ['string', 'null'] },
          img_url: { type: ['string', 'null'] },
          category: { type: ['string', 'null'] },
          published: { type: 'boolean' },
          created_by: { type: 'string', format: 'uuid' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    '/courses': {
      get: {
        tags: ['Courses'],
        operationId: 'listCourses',
        summary: 'Liste les cours par pages de deux',
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer', minimum: 1, default: 1 },
          },
        ],
        responses: {
          '200': { description: 'Cours de la page et métadonnées de pagination' },
          '400': error('Numéro de page invalide'),
        },
      },
      post: {
        ...secured,
        tags: ['Courses'],
        operationId: 'createCourse',
        summary: 'Crée un cours (administrateur ou professeur)',
        requestBody: body('CreateCourseInput'),
        responses: {
          '201': { description: 'Cours créé' },
          '400': error('Données invalides'),
          '401': error('Non authentifié'),
          '403': error('Administrateur ou professeur requis'),
        },
      },
    },
    '/courses/{id}': {
      get: {
        tags: ['Courses'],
        operationId: 'getCourse',
        summary: 'Détaille un cours',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Détail du cours' },
          '400': error('ID de cours invalide'),
          '404': error('Cours introuvable'),
        },
      },
      patch: {
        ...secured,
        tags: ['Courses'],
        operationId: 'updateCourse',
        summary: 'Modifie un cours (son professeur créateur ou un administrateur)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('UpdateCourseInput'),
        responses: {
          '200': { description: 'Cours modifié' },
          '400': error('ID ou données invalides'),
          '401': error('Non authentifié'),
          '403': error('Modification interdite'),
          '404': error('Cours introuvable'),
        },
      },
      delete: {
        ...secured,
        tags: ['Courses'],
        operationId: 'deleteCourse',
        summary: 'Supprime un cours (soft delete ; son professeur créateur ou un administrateur)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Cours marqué comme supprimé' },
          '400': error('ID de cours invalide'),
          '401': error('Non authentifié'),
          '403': error('Suppression interdite'),
          '404': error('Cours introuvable'),
        },
      },
    },
    '/courses/{id}/publish': {
      post: {
        ...secured,
        tags: ['Courses'],
        operationId: 'publishCourse',
        summary: 'Publie un cours (son professeur créateur ou un administrateur)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Cours publié' },
          '400': error('ID de cours invalide'),
          '401': error('Non authentifié'),
          '403': error('Publication interdite'),
          '404': error('Cours introuvable'),
        },
      },
    },
    '/courses/{id}/modules': {
      post: {
        ...secured,
        tags: ['Courses'],
        operationId: 'createCourseModule',
        summary: 'Ajoute un module au cours (son professeur créateur ou un administrateur)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('CreateCourseModuleInput'),
        responses: {
          '201': { description: 'Module créé' },
          '400': error('ID ou données invalides'),
          '401': error('Non authentifié'),
          '403': error('Ajout interdit'),
          '404': error('Cours introuvable'),
        },
      },
    },
    '/courses/modules/{moduleId}/lessons': {
      post: {
        ...secured,
        tags: ['Courses'],
        operationId: 'createLesson',
        summary: 'Ajoute une leçon à un module (son professeur créateur ou un administrateur)',
        parameters: [{
          name: 'moduleId',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        }],
        requestBody: body('CreateLessonInput'),
        responses: {
          '201': { description: 'Leçon créée' },
          '400': error('ID ou données invalides'),
          '401': error('Non authentifié'),
          '403': error('Ajout interdit'),
          '404': error('Module ou cours introuvable'),
        },
      },
    },
    '/courses/{courseId}/enroll': {
      post: {
        ...secured,
        tags: ['Enrollments'],
        operationId: 'selfEnroll',
        summary: 'Inscrit l’apprenant connecté à un cours publié',
        parameters: [{
          name: 'courseId',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        }],
        responses: {
          '201': { description: 'Inscription créée' },
          '400': error('ID invalide'),
          '401': error('Non authentifié'),
          '403': error('Auto-inscription interdite'),
          '404': error('Cours introuvable'),
          '409': error('Apprenant déjà inscrit'),
        },
      },
    },
    '/courses/{courseId}/enrollments': {
      get: {
        ...secured,
        tags: ['Enrollments'],
        operationId: 'listCourseEnrollments',
        summary: 'Liste les apprenants inscrits (créateur du cours ou admin)',
        parameters: [{
          name: 'courseId',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        }],
        responses: {
          '200': { description: 'Liste des inscriptions' },
          '401': error('Non authentifié'),
          '403': error('Accès interdit'),
          '404': error('Cours introuvable'),
        },
      },
      post: {
        ...secured,
        tags: ['Enrollments'],
        operationId: 'enrollLearner',
        summary: 'Inscrit un apprenant (créateur du cours ou admin)',
        parameters: [{
          name: 'courseId',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        }],
        requestBody: body('EnrollLearnerInput'),
        responses: {
          '201': { description: 'Inscription créée' },
          '400': error('Données invalides ou utilisateur non apprenant'),
          '401': error('Non authentifié'),
          '403': error('Inscription interdite'),
          '404': error('Cours ou apprenant introuvable'),
          '409': error('Apprenant déjà inscrit'),
        },
      },
    },
    '/enrollments/me': {
      get: {
        ...secured,
        tags: ['Enrollments'],
        operationId: 'listMyEnrollments',
        summary: 'Liste les inscriptions de l’apprenant connecté',
        responses: {
          '200': { description: 'Inscriptions et progression' },
          '401': error('Non authentifié'),
          '403': error('Route réservée aux apprenants'),
        },
      },
    },
    '/enrollments/{enrollmentId}/lessons/{lessonId}/progress': {
      put: {
        ...secured,
        tags: ['Progress'],
        operationId: 'updateLessonProgress',
        summary: 'Met à jour la progression d’une leçon pour son inscription',
        parameters: [
          {
            name: 'enrollmentId',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
          {
            name: 'lessonId',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: body('UpdateLessonProgressInput'),
        responses: {
          '200': { description: 'Progression mise à jour' },
          '400': error('ID ou progression invalide'),
          '401': error('Non authentifié'),
          '403': error('Modification interdite'),
          '404': error('Inscription ou leçon introuvable'),
        },
      },
    },
    '/health': {
      get: {
        tags: ['System'],
        operationId: 'health',
        summary: 'Vérifie le processus HTTP',
        responses: { '200': { description: 'API disponible' } },
      },
    },
    '/health/database': {
      get: {
        tags: ['System'],
        operationId: 'databaseHealth',
        summary: 'Vérifie la connexion MySQL',
        responses: { '200': { description: 'MySQL disponible' }, '500': error('MySQL indisponible') },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        operationId: 'register',
        summary: 'Crée un compte apprenant et une première session',
        requestBody: body('RegisterInput'),
        responses: {
          '201': { description: 'Compte créé' },
          '400': error('Données invalides'),
          '409': error('Email déjà utilisé'),
          '429': error('Trop de tentatives'),
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        operationId: 'login',
        summary: 'Ouvre une session',
        requestBody: body('LoginInput'),
        responses: {
          '200': { description: 'Utilisateur et paire de jetons' },
          '401': error('Identifiants invalides'),
          '429': error('Compte ou IP limité'),
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Authentication'],
        operationId: 'refresh',
        summary: 'Effectue la rotation du refresh token',
        requestBody: body('RefreshInput'),
        responses: {
          '200': { description: 'Nouvelle paire de jetons' },
          '401': error('Jeton invalide, expiré ou réutilisé'),
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Authentication'],
        operationId: 'logout',
        summary: 'Révoque la session du refresh token',
        requestBody: body('RefreshInput'),
        responses: { '200': { description: 'Déconnexion idempotente' } },
      },
    },
    '/auth/forgot-password': {
      post: {
        tags: ['Authentication'],
        operationId: 'forgotPassword',
        summary: 'Demande un lien sans révéler si le compte existe',
        requestBody: body('ForgotPasswordInput'),
        responses: { '202': { description: 'Demande acceptée' }, '429': error('Limite atteinte') },
      },
    },
    '/auth/reset-password': {
      post: {
        tags: ['Authentication'],
        operationId: 'resetPassword',
        summary: 'Consomme un token et remplace le mot de passe',
        requestBody: body('ResetPasswordInput'),
        responses: { '200': { description: 'Mot de passe modifié' }, '410': error('Token expiré ou utilisé') },
      },
    },
    '/auth/email/verify': {
      post: {
        tags: ['Authentication'],
        operationId: 'verifyEmail',
        summary: 'Vérifie une adresse avec un token à usage unique',
        requestBody: body('VerifyEmailInput'),
        responses: { '200': { description: 'Adresse vérifiée' }, '410': error('Token expiré ou utilisé') },
      },
    },
    '/auth/me': {
      get: {
        ...secured,
        tags: ['Profile'],
        operationId: 'me',
        summary: 'Retourne le profil courant',
        responses: { '200': { description: 'Profil' }, '401': error('Non authentifié') },
      },
    },
    '/auth/profile': {
      patch: {
        ...secured,
        tags: ['Profile'],
        operationId: 'updateProfile',
        summary: 'Modifie le nom du profil',
        requestBody: body('UpdateProfileInput'),
        responses: { '200': { description: 'Profil modifié' }, '401': error('Non authentifié') },
      },
    },
    '/auth/password': {
      patch: {
        ...secured,
        tags: ['Profile'],
        operationId: 'changePassword',
        summary: 'Change le mot de passe et révoque toutes les sessions',
        requestBody: body('ChangePasswordInput'),
        responses: { '200': { description: 'Mot de passe modifié' }, '401': error('Mot de passe actuel incorrect') },
      },
    },
    '/auth/email/change': {
      post: {
        ...secured,
        tags: ['Profile'],
        operationId: 'changeEmail',
        summary: 'Change l’email, révoque les sessions et demande une vérification',
        requestBody: body('ChangeEmailInput'),
        responses: { '200': { description: 'Adresse modifiée' }, '409': error('Adresse déjà utilisée') },
      },
    },
    '/auth/email/verification-notification': {
      post: {
        ...secured,
        tags: ['Profile'],
        operationId: 'resendVerification',
        summary: 'Renvoie le lien de vérification',
        responses: { '202': { description: 'Demande acceptée' }, '429': error('Limite atteinte') },
      },
    },
    '/auth/logout-all': {
      post: {
        ...secured,
        tags: ['Sessions'],
        operationId: 'logoutAll',
        summary: 'Révoque toutes les sessions',
        responses: { '200': { description: 'Toutes les sessions sont révoquées' } },
      },
    },
    '/auth/sessions': {
      get: {
        ...secured,
        tags: ['Sessions'],
        operationId: 'listSessions',
        summary: 'Liste les appareils connectés',
        responses: { '200': { description: 'Sessions actives' } },
      },
    },
    '/auth/sessions/{sessionId}': {
      delete: {
        ...secured,
        tags: ['Sessions'],
        operationId: 'revokeSession',
        summary: 'Révoque une session appartenant au compte',
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Session révoquée' }, '404': error('Session introuvable') },
      },
    },
    '/auth/account': {
      delete: {
        ...secured,
        tags: ['Profile'],
        operationId: 'deactivateAccount',
        summary: 'Désactive le compte après confirmation',
        requestBody: body('DeactivateAccountInput'),
        responses: {
          '200': { description: 'Compte désactivé' },
          '400': error('Confirmation invalide'),
          '401': error('Mot de passe actuel incorrect'),
          '403': error('Action interdite'),
        },
      },
    },
    '/users': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'listUsers',
        summary: 'Liste, filtre et pagine les utilisateurs',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          {
            name: 'per_page',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          },
          { name: 'search', in: 'query', schema: { type: 'string', maxLength: 100 } },
          {
            name: 'role',
            in: 'query',
            schema: { type: 'string', enum: ['admin', 'teacher', 'learner'] },
          },
          { name: 'is_active', in: 'query', schema: { type: 'boolean' } },
          { name: 'is_verified', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: { '200': { description: 'Liste paginée' }, '403': error('Admin requis') },
      },
      post: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'createUser',
        summary: 'Crée un utilisateur avec un rôle',
        requestBody: body('CreateUserInput'),
        responses: { '201': { description: 'Utilisateur créé' }, '409': error('Email utilisé') },
      },
    },
    '/users/teacher/{id}/courses': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'listTeacherCourses',
        summary: 'Liste les cours créés par un professeur',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Cours du professeur' },
          '403': error('Admin requis'),
          '404': error('Professeur introuvable'),
        },
      },
    },
    '/users/{id}': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'showUser',
        summary: 'Affiche un utilisateur',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Utilisateur' }, '404': error('Introuvable') },
      },
    },
    '/users/{id}/role': {
      patch: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'updateUserRole',
        summary: 'Modifie le rôle et révoque les sessions',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('UpdateUserRoleInput'),
        responses: { '200': { description: 'Rôle modifié' }, '403': error('Dernier admin protégé') },
      },
    },
    '/users/{id}/active': {
      patch: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'updateUserStatus',
        summary: 'Active ou désactive un compte',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: body('UpdateUserActiveInput'),
        responses: { '200': { description: 'Statut modifié' }, '403': error('Action interdite') },
      },
    },
    '/users/{id}/revoke-sessions': {
      post: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'adminRevokeSessions',
        summary: 'Révoque toutes les sessions d’un utilisateur',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Sessions révoquées' } },
      },
    },
    '/users/{id}/security-events': {
      get: {
        ...secured,
        tags: ['Users administration'],
        operationId: 'listSecurityEvents',
        summary: 'Liste les derniers événements d’authentification',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Événements' } },
      },
    },
    '/demo/authenticated': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoAuthenticated',
        summary: 'Démontre authenticate',
        responses: { '200': { description: 'Autorisé' }, '401': error('Non authentifié') },
      },
    },
    '/demo/verified': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoVerified',
        summary: 'Démontre requireVerifiedEmail',
        responses: { '200': { description: 'Autorisé' }, '403': error('Email non vérifié') },
      },
    },
    '/demo/admin': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoAdmin',
        summary: 'Démontre authorize(admin)',
        responses: { '200': { description: 'Autorisé' }, '403': error('Rôle insuffisant') },
      },
    },
    '/demo/teaching-team': {
      get: {
        ...secured,
        tags: ['Authorization demos'],
        operationId: 'demoTeachingTeam',
        summary: 'Démontre authorize(admin, teacher)',
        responses: { '200': { description: 'Autorisé' }, '403': error('Rôle insuffisant') },
      },
    },
  },
} as const
