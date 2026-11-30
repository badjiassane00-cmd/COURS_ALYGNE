
const COULEURS_COURS = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6']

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
    formateur: cours.teacher?.name || 'Équipe Alygne',
    lettre: titre.charAt(0).toUpperCase(),
    k: COULEURS_COURS[couleur % COULEURS_COURS.length],
    modules,
    nombreLecons,
  }
}
