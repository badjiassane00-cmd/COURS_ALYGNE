const URL_API = import.meta.env.VITE_API_URL ?? ''
let renouvellementEnCours = null

async function lireReponse(reponse, messageErreur) {
  const json = await reponse.json().catch(() => ({}))
  if (!reponse.ok || !json.success) {
    const payloadErreur = json.error ?? json
    const message = payloadErreur?.message || messageErreur
    const requestId = json.request_id
    const error = new Error(
      reponse.status >= 500
        ? `${message}${requestId ? ` (référence ${requestId})` : ''}. Consultez les logs du backend.`
        : message,
    )
    error.status = reponse.status
    error.code = payloadErreur?.code
    error.details = payloadErreur?.details ?? payloadErreur?.issues ?? payloadErreur?.errors
    error.requestId = requestId
    throw error
  }
  return json
}

async function requeteAuthentifiee(url, options = {}) {
  const envoyer = (token) => fetch(`${URL_API}${url}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  let token = localStorage.getItem('access_token')
  let reponse = await envoyer(token)
  if (reponse.status === 401 && token) {
    try {
      // Plusieurs appels peuvent expirer ensemble : ne faire tourner le refresh
      // token qu'une fois, car l'API invalide l'ancien dès sa première utilisation.
      if (localStorage.getItem('access_token') === token) {
        await renouvelerSession(token)
      }
      token = localStorage.getItem('access_token')
      if (!token) throw new Error('Votre session a expiré. Veuillez vous reconnecter.')
      reponse = await envoyer(token)
    } catch (error) {
      supprimerSession()
      throw error
    }
  }
  if (reponse.status === 401) supprimerSession()
  return lireReponse(reponse, 'La requête a échoué.')
}

function renouvelerSession(ancienAccessToken) {
  if (localStorage.getItem('access_token') !== ancienAccessToken) return Promise.resolve()
  if (!renouvellementEnCours) {
    renouvellementEnCours = (async () => {
      const refreshToken = localStorage.getItem('refresh_token')
      if (!refreshToken) throw new Error('Votre session a expiré. Veuillez vous reconnecter.')
      const reponse = await fetch(`${URL_API}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })
      const resultat = await lireReponse(reponse, 'Votre session a expiré. Veuillez vous reconnecter.')
      localStorage.setItem('access_token', resultat.data.access_token)
      localStorage.setItem('refresh_token', resultat.data.refresh_token)
    })().finally(() => { renouvellementEnCours = null })
  }
  return renouvellementEnCours
}

export async function seConnecter(email, motDePasse) {
  const reponse = await fetch(`${URL_API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: motDePasse }),
  })
  const json = await lireReponse(reponse, 'Connexion impossible.')
  return json.data
}

export async function inscrire(name, email, password, passwordConfirmation) {
  const reponse = await fetch(`${URL_API}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }, 
    body: JSON.stringify({
      name: name.trim().replace(/\s+/g, ' '),
      email: email.trim().toLowerCase(),
      password,
      password_confirmation: passwordConfirmation,
    }),
  })
  const json = await lireReponse(reponse, 'Inscription impossible.')
  return json.data
}

export async function verifierAdresseEmail(token) {
  const reponse = await fetch(`${URL_API}/api/auth/email/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  })
  const json = await lireReponse(reponse, 'Impossible de vérifier cette adresse e-mail.')
  return json.data
}

export async function renvoyerLienVerification() {
  const resultat = await requeteAuthentifiee('/api/auth/email/verification-notification', {
    method: 'POST',
  })
  return resultat.data
}

export async function listerCours(page = 1) {
  const reponse = await fetch(`${URL_API}/api/courses?page=${page}`)
  return lireReponse(reponse, 'Impossible de charger les cours.')
}

export async function listerTousLesCours() {
  const premierePage = await listerCours(1)
  const cours = [...premierePage.data]
  const nombrePages = premierePage.meta?.total_pages ?? 1

  for (let page = 2; page <= nombrePages; page += 1) {
    const resultat = await listerCours(page)
    cours.push(...resultat.data)
  }

  const idsVus = new Set()
  return cours.filter((course) => {
    if (course.id === undefined || course.id === null) return true
    const id = String(course.id)
    if (idsVus.has(id)) return false
    idsVus.add(id)
    return true
  })
}

export async function obtenirCours(id) {
  const resultat = await fetch(`${URL_API}/api/courses/${id}`)
  const json = await lireReponse(resultat, 'Impossible de charger ce cours.')
  return json.data
}

export async function inscrireAuCours(id) {
  const resultat = await requeteAuthentifiee(`/api/courses/${id}/enroll`, {
    method: 'POST',
  })
  return resultat.data
}

export async function obtenirMonProfil() {
  const resultat = await requeteAuthentifiee('/api/auth/me')
  return resultat.data
}

export async function modifierMonProfil(profil) {
  const resultat = await requeteAuthentifiee('/api/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(profil),
  })
  return resultat.data
}

export async function obtenirSignaturePhotoProfil() {
  const resultat = await requeteAuthentifiee('/api/auth/profile/avatar-signature', { method: 'POST' })
  return resultat.data
}

export async function modifierMonEmail(email, current_password) {
  const resultat = await requeteAuthentifiee('/api/auth/email/change', {
    method: 'POST',
    body: JSON.stringify({ email, current_password }),
  })
  return resultat.data
}

export async function obtenirMesInscriptions() {
  const resultat = await requeteAuthentifiee('/api/enrollments/me')
  return resultat.data
}

export async function obtenirMesCoursGeres() {
  const resultat = await requeteAuthentifiee('/api/courses/mine')
  return resultat.data
}

export async function creerCours(input) {
  const resultat = await requeteAuthentifiee('/api/courses', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return resultat.data
}

export async function publierCours(id) {
  const resultat = await requeteAuthentifiee(`/api/courses/${id}/publish`, { method: 'POST' })
  return resultat.data
}
export async function modifierCours(id, input) {
  return (await requeteAuthentifiee(`/api/courses/${id}`, { method: 'PATCH', body: JSON.stringify(input) })).data
}
export async function supprimerCours(id) {
  return (await requeteAuthentifiee(`/api/courses/${id}`, { method: 'DELETE' })).data
}
export async function creerModuleCours(courseId, input) {
  return (await requeteAuthentifiee(`/api/courses/${courseId}/modules`, {
    method: 'POST', body: JSON.stringify(input),
  })).data
}
export async function supprimerModuleCours(moduleId) {
  return (await requeteAuthentifiee(`/api/courses/modules/${moduleId}`, { method: 'DELETE' })).data
}
export async function creerLeconModule(moduleId, input) {
  return (await requeteAuthentifiee(`/api/courses/modules/${moduleId}/lessons`, {
    method: 'POST', body: JSON.stringify(input),
  })).data
}
export async function mettreAJourProgressionLecon(enrollmentId, lessonId, progressPercent) {
  return (await requeteAuthentifiee(`/api/enrollments/${enrollmentId}/lessons/${lessonId}/progress`, {
    method: 'PUT', body: JSON.stringify({ progress_percent: progressPercent }),
  })).data
}

export async function obtenirApprenantsCours(courseId) {
  const resultat = await requeteAuthentifiee(`/api/courses/${courseId}/enrollments`)
  return resultat.data
}

export async function listerUtilisateurs(filtres = {}) {
  const params = new URLSearchParams({ page: String(filtres.page ?? 1), per_page: String(filtres.per_page ?? 20) })
  if (filtres.search) params.set('search', filtres.search)
  if (filtres.role) params.set('role', filtres.role)
  if (filtres.is_active !== undefined) params.set('is_active', String(filtres.is_active))
  if (filtres.is_verified !== undefined) params.set('is_verified', String(filtres.is_verified))
  const resultat = await requeteAuthentifiee(`/api/users?${params}`)
  return { utilisateurs: resultat.data, pagination: resultat.meta }
}

export async function creerUtilisateur(input) {
  return (await requeteAuthentifiee('/api/users', { method: 'POST', body: JSON.stringify(input) })).data
}
export async function obtenirUtilisateur(id) {
  return (await requeteAuthentifiee(`/api/users/${id}`)).data
}
export async function modifierRoleUtilisateur(id, role) {
  return (await requeteAuthentifiee(`/api/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) })).data
}
export async function modifierStatutUtilisateur(id, is_active) {
  return (await requeteAuthentifiee(`/api/users/${id}/active`, { method: 'PATCH', body: JSON.stringify({ is_active }) })).data
}
export async function revoquerSessionsUtilisateur(id) {
  return (await requeteAuthentifiee(`/api/users/${id}/revoke-sessions`, { method: 'POST' })).data
}
export async function obtenirEvenementsSecuriteUtilisateur(id) {
  return (await requeteAuthentifiee(`/api/users/${id}/security-events`)).data
}

export async function demarrerLive(courseId, access_mode, scheduled_at = null) {
  return (await requeteAuthentifiee(`/api/live/courses/${courseId}/live`, {
    method: 'POST',
    body: JSON.stringify({ access_mode, ...(scheduled_at ? { scheduled_at } : {}) }),
  })).data
}
export async function obtenirLiveCours(courseId) {
  return (await fetch(`${URL_API}/api/live/courses/${courseId}/live`).then((r) => lireReponse(r, 'Impossible de charger le live.'))).data
}
export async function listerLivesProgrammes() {
  return (await fetch(`${URL_API}/api/live/upcoming`).then((r) => lireReponse(r, 'Impossible de charger les directs programmés.'))).data
}
export async function activerLiveProgramme(sessionId) {
  return (await requeteAuthentifiee(`/api/live/${sessionId}/start`, { method: 'POST' })).data
}
export async function rejoindreLive(sessionId) {
  return (await requeteAuthentifiee(`/api/live/${sessionId}/join`, { method: 'POST' })).data
}
export async function obtenirLive(sessionId) {
  return (await fetch(`${URL_API}/api/live/${sessionId}`).then((r) => lireReponse(r, 'Live introuvable.'))).data
}
export async function rejoindreLivePublic(sessionId, display_name) {
  return (await fetch(`${URL_API}/api/live/${sessionId}/public-token`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ display_name }) }).then((r) => lireReponse(r, 'Ce live n’est pas accessible publiquement.'))).data
}
export async function demanderAccesLivePublic(sessionId, display_name) {
  return (await fetch(`${URL_API}/api/live/${sessionId}/public-requests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ display_name }) }).then((r) => lireReponse(r, 'Impossible d’envoyer la demande d’accès.'))).data
}
export async function obtenirStatutDemandeLivePublic(sessionId, requestId) {
  return (await fetch(`${URL_API}/api/live/${sessionId}/public-requests/${requestId}`).then((r) => lireReponse(r, 'Impossible de vérifier la demande d’accès.'))).data
}
export async function annulerDemandeAccesLivePublic(sessionId, requestId) {
  return (await fetch(`${URL_API}/api/live/${sessionId}/public-requests/${requestId}`, { method: 'DELETE' }).then((r) => lireReponse(r, 'Impossible d’annuler la demande d’accès.'))).data
}
export async function annulerMaDemandeAccesLive(sessionId) {
  return (await requeteAuthentifiee(`/api/live/${sessionId}/my-request`, { method: 'DELETE' })).data
}
export async function terminerLive(sessionId) {
  return (await requeteAuthentifiee(`/api/live/${sessionId}/end`, { method: 'POST' })).data
}
export async function demandesLive(sessionId) {
  return (await requeteAuthentifiee(`/api/live/${sessionId}/requests`)).data
}
export async function repondreDemandeLive(sessionId, requestId, status) {
  return (await requeteAuthentifiee(`/api/live/${sessionId}/requests/${requestId}`, { method: 'PATCH', body: JSON.stringify({ status }) })).data
}

export const enregistrerSession = (d) => {
  localStorage.setItem('access_token', d.access_token)
  localStorage.setItem('refresh_token', d.refresh_token)
  localStorage.setItem('role', d.user.role)
}
export const supprimerSession = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('role')
}

export async function deconnecter() {
  const refreshToken = localStorage.getItem('refresh_token')
  supprimerSession()
  if (!refreshToken) return
  await fetch(`${URL_API}/api/auth/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
}

export const estConnecte = () => Boolean(localStorage.getItem('access_token'))

export const roleActuel = () => localStorage.getItem('role')
