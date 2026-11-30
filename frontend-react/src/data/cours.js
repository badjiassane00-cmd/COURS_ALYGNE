
const COULEURS_COURS = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6']
const CLE_COURS_RECENTS = 'netschool:recent-courses'

export function lireCoursRecemmentConsultes() {
  try {
    const valeur = JSON.parse(localStorage.getItem(CLE_COURS_RECENTS) || '[]')
    return Array.isArray(valeur) ? valeur.filter((item) => item && typeof item.id === 'string') : []
  } catch {
    return []
  }
}

export function memoriserCoursConsulte(id) {
  if (!id) return
  const coursRecents = lireCoursRecemmentConsultes().filter((item) => item.id !== id)
  coursRecents.unshift({ id, consulted_at: new Date().toISOString() })
  try { localStorage.setItem(CLE_COURS_RECENTS, JSON.stringify(coursRecents.slice(0, 12))) } catch { /* Le catalogue reste utilisable sans stockage local. */ }
}

export function adapterCours(cours) {
  const titre = cours.title || 'Cours sans titre'
  const id = cours.id
  const couleur = [...String(id)].reduce((total, lettre) => total + lettre.charCodeAt(0), 0)
  const modules = cours.modules ?? []
  const nombreLecons = modules.reduce(
    (total, module) => total + (module.lessons?.length ?? 0),
    0,
  )

  return {
    ...cours,
    titre,
    categorie: cours.category || 'Général',
    formateur: cours.teacher?.name || 'Équipe NetSchool',
    lettre: titre.charAt(0).toUpperCase(),
    k: COULEURS_COURS[couleur % COULEURS_COURS.length],
    modules,
    nombreLecons,
  }
}
