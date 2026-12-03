import { Link, useLocation } from 'react-router-dom'
import { estConnecte, roleActuel } from '../api.js'

const tableauxDeBord = {
  learner: [
    ['/apprenant#overview', 'Accueil', '⌂'],
    ['/apprenant#formations', 'Mes cours', '▣'],
    ['/cours', 'Catalogue', '⌕'],
    ['/profil', 'Profil', '☺'],
  ],
  teacher: [
    ['/formateur#overview', 'Accueil', '⌂'],
    ['/formateur#formations', 'Formations', '▣'],
    ['/formateur#directs', 'Directs', '◉'],
    ['/profil', 'Profil', '☺'],
  ],
  admin: [
    ['/admin#overview', 'Accueil', '⌂'],
    ['/admin#utilisateurs', 'Utilisateurs', '◎'],
    ['/admin#formations', 'Formations', '▣'],
    ['/profil', 'Profil', '☺'],
  ],
}

const navigationVisiteur = [
  ['/', 'Accueil', '⌂'],
  ['/cours', 'Cours', '▣'],
  ['/login', 'Connexion', '↪'],
  ['/register', 'Inscription', '＋'],
]

function estActif(chemin, location) {
  const [pathname, hash] = chemin.split('#')
  if (location.pathname !== pathname && !(pathname === '/cours' && location.pathname.startsWith('/cours/'))) return false
  return hash ? location.hash === `#${hash}` || (!location.hash && hash === 'overview') : true
}

export default function NavigationMobile() {
  const location = useLocation()
  const connecte = estConnecte()
  const role = roleActuel()
  const items = connecte ? tableauxDeBord[role] ?? navigationVisiteur : navigationVisiteur

  return (
    <nav className="mobile-bottom-nav" aria-label="Navigation principale">
      {items.map(([to, label, icon]) => {
        const active = estActif(to, location)
        return (
          <Link key={to} to={to} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>
            <i aria-hidden="true">{icon}</i>
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
