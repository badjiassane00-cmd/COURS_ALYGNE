#question 1 : 

Pour un POST qui va jusqu'au contrôleur, les middlewares traversés sont, dans l'ordre : requestId, pinoHttp, helmet, cors, express.json, express.urlencoded, le limiteur général createRateLimiter,  registerLimiter, loginLimiter ou recoveryLimiter, requireVerifiedEmail  authorize('admin'), validateParams, validateBody ,ovalidateQuery 



authenticate n'est pas dans le chemin de /register parce que c'est une route publique : l'utilisateur n'a pas encore de compte, donc pas de jeton à présenter. Il ne s'applique qu'aux routes écrites après authRouter.use(authenticate) dans auth.routes.ts, et /register est déclarée avant

#question 2:

{
    "name":  "Awa Ndiaye   ",
    "email" "AWA@EXEMPLE.COM",
    "password": "passer1234",
    "password_confirmation" : "passer1234",
    "role" : "admin"
}


passer1234 n’a pas de majuscule, donc validateBody renvoie une 400  Ajoutez une majuscule . Avec un mot de passe valide comme Passer1234, AuthService.register recevrait { name: "Awa Ndiaye", email: "awa@exemple.com", password: "Passer1234", password_confirmation: "Passer1234" }, car Zod retire les espaces du nom, met l’email en minuscules et supprime le champ role inconnu, et le compte serait créé avec le rôle learner.


#question 3: 

Le champ role n’est pas déclaré dans registerSchema (auth.schema.ts) et AuthService.register écrit role: 'learner'  dans users.create


#question 4: 

Les données hachées par table sont : 
users (password_hash),
refresh_tokens (token_hash), 
one_time_tokens (token_hash, context_hash) 
auth_audit_events (email_hash),

#question 5 :

findByEmail ne suffit pas car la vérification et l’insertion sont deux étapes séparées dans AuthService.register
deux inscriptions simultanées passent toutes deux findByEmail .
L'index unique users_email_uq  bloque la seconde 

#question 6: question suivant ; apres une inscription réussie , le terminal doit afficher un log structurer contenant uniquement :
-l'identifiant du compte 
-le nom du compte 
-le message : nouveau compte réé

constrainte: 
-aucun log si l'inscription échoue 
-aucun mot de passe , email ou jeton dans ce log 
-utiliser le logger du projet , pas de console.log


reponse : auth.service ligne 92

#question 7 : la reponse 201 create doit contenir Location : /api/users/{id-nouvel-utilisateur}

reponse :  auth/auth.controller.ts ligne 29


#question 8 : toutes les responses créeent par sendsuccess doit inclure l'identifiant déja placer dans l'entête x-request-id : 
{
    "succes": "true",
    "data" : "",
    "requeste_id": "id"
}

reponse : shared/api-response.ts ligne 11



#question : ajouter X-API-Version à toutes les réponses y compris erreur et 404

