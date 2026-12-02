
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
  const source = cours && typeof cours === 'object' ? cours : {}
  const titre = typeof source.title === 'string' && source.title.trim() ? source.title : 'Cours sans titre'
  const id = source.id ?? ''
  const couleur = [...String(id)].reduce((total, lettre) => total + lettre.charCodeAt(0), 0)
  const modules = Array.isArray(source.modules) ? source.modules : []
  const nombreLecons = modules.reduce(
    (total, module) => total + (Array.isArray(module?.lessons) ? module.lessons.length : 0),
    0,
  )
  const formateur = source.teacher && typeof source.teacher === 'object' ? source.teacher.name : null

  return {
    ...source,
    titre,
    categorie: source.category || 'Général',
    formateur: formateur || 'Équipe NetSchool',
    lettre: titre.charAt(0).toUpperCase(),
    k: COULEURS_COURS[couleur % COULEURS_COURS.length],
    modules,
    nombreLecons,
  }
}
