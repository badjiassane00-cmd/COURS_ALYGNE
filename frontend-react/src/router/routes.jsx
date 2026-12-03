import Accueil from '../pages/Accueil.jsx'
import ListeCours from '../pages/ListeCours.jsx'
import DetailCours from '../pages/DetailCours.jsx'
import Connexion from '../pages/Connexion.jsx'
import Inscription from '../pages/Inscription.jsx'
import Profil from '../pages/Profil.jsx'
import VerificationEmail from '../pages/VerificationEmail.jsx'
import BoundaryErreur from '../components/BoundaryErreur.jsx'

// import Bonjour from '../pages/Bonjour.jsx'

// import DalalAkDiam from '../pages/DalalAkDiam.jsx'

import TableauDeBord from '../pages/TableauDeBord.jsx'
import PageIntrouvable from '../pages/PageIntrouvable.jsx'
import { lazy, Suspense } from 'react'

const LiveRoom = lazy(() => import('../pages/LiveRoom.jsx'))


export const routes = [
  { path: '/', element: <Accueil />, acces: 'public', miseEnPage: 'public' },
  { path: '/cours', element: <ListeCours />, acces: 'public', miseEnPage: 'public' },
  { path: '/cours/:id', element: <DetailCours />, acces: 'public', miseEnPage: 'public' },
  { path: '/login', element: <Connexion />, acces: 'invite', miseEnPage: 'nu' },
  { path: '/register', element: <Inscription />, acces: 'invite', miseEnPage: 'nu' },
  { path: '/verify-email', element: <VerificationEmail />, acces: 'public', miseEnPage: 'public' },
  { path: '/profil', element: <Profil />, acces: 'connecte', miseEnPage: 'nu' },
  { path: '/live/:sessionId', element: <BoundaryErreur><Suspense fallback={<main className="livekit-entry"><p className="muted">Chargement du live…</p></main>}><LiveRoom /></Suspense></BoundaryErreur>, acces: 'public', miseEnPage: 'nu' },

  // { path: '/bonjour', element: <Bonjour />, acces: 'public', miseEnPage: 'nu' },
  // { path: '/dalal-ak-diam', element: <DalalAkDiam />, acces: 'public', miseEnPage: 'nu' },

  { path: '/apprenant', element: <BoundaryErreur eyebrow="Espace apprenant" titre="Votre espace n’a pas pu s’afficher" description="Un problème a interrompu l’affichage de votre tableau de bord. Réessayez de charger la page." href="/cours" lien="Explorer les cours"><TableauDeBord titre="Espace apprenant" /></BoundaryErreur>, acces: 'connecte', roles: ['learner'], miseEnPage: 'nu' },
  { path: '/formateur', element: <BoundaryErreur eyebrow="Espace formateur" titre="Votre espace n’a pas pu s’afficher" description="Un problème a interrompu l’affichage de votre tableau de bord. Réessayez de charger la page." href="/cours" lien="Retour au catalogue"><TableauDeBord titre="Espace formateur" /></BoundaryErreur>, acces: 'connecte', roles: ['teacher'], miseEnPage: 'nu' },
  { path: '/admin', element: <BoundaryErreur eyebrow="Administration" titre="Le tableau de bord n’a pas pu s’afficher" description="Un problème a interrompu l’affichage de l’administration. Réessayez de charger la page." href="/" lien="Retour à l’accueil"><TableauDeBord titre="Administration" /></BoundaryErreur>, acces: 'connecte', roles: ['admin'], miseEnPage: 'nu' },
  { path: '*', element: <PageIntrouvable />, acces: 'public', miseEnPage: 'public' },
]
