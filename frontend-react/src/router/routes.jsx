import Accueil from '../pages/Accueil.jsx'
import ListeCours from '../pages/ListeCours.jsx'
import DetailCours from '../pages/DetailCours.jsx'
import Connexion from '../pages/Connexion.jsx'
import Inscription from '../pages/Inscription.jsx'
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
  { path: '/live/:sessionId', element: <BoundaryErreur><Suspense fallback={<main className="livekit-entry"><p className="muted">Chargement du live…</p></main>}><LiveRoom /></Suspense></BoundaryErreur>, acces: 'public', miseEnPage: 'nu' },

  // { path: '/bonjour', element: <Bonjour />, acces: 'public', miseEnPage: 'nu' },
  // { path: '/dalal-ak-diam', element: <DalalAkDiam />, acces: 'public', miseEnPage: 'nu' },

  { path: '/apprenant', element: <TableauDeBord titre="Espace apprenant" />, acces: 'connecte', roles: ['learner'], miseEnPage: 'public' },
  { path: '/formateur', element: <TableauDeBord titre="Espace formateur" />, acces: 'connecte', roles: ['teacher'], miseEnPage: 'public' },
  { path: '/admin', element: <TableauDeBord titre="Administration" />, acces: 'connecte', roles: ['admin'], miseEnPage: 'public' },
  { path: '*', element: <PageIntrouvable />, acces: 'public', miseEnPage: 'public' },
]
