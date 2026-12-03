import { Route, Routes, useLocation } from 'react-router-dom'
import MiseEnPagePublique from '../components/MiseEnPagePublique.jsx'
import NavigationMobile from '../components/NavigationMobile.jsx'
import Garde from './Garde.jsx'
import { routes } from './routes.jsx'

export default function RoutageApp() {
  const location = useLocation()
  return (
    <div className="app-shell app-shell-mobile-nav">
      <Routes>
        {routes.map(({ path, element, acces, roles, miseEnPage }) => {
          // Les transformations de l'animation créent un nouveau contexte CSS et
          // empêchent les navigations sticky/fixed des tableaux de bord de rester
          // attachées à la fenêtre.
          const dashboard = ['/apprenant', '/formateur', '/admin'].includes(location.pathname)
          const contenu = <div key={location.pathname} className={dashboard ? 'route-transition dashboard-route-transition' : 'route-transition'}>{element}</div>
          const page = miseEnPage === 'public' ? <MiseEnPagePublique>{contenu}</MiseEnPagePublique> : contenu
          return <Route key={path} path={path} element={<Garde acces={acces} roles={roles}>{page}</Garde>} />
        })}
      </Routes>
      <NavigationMobile />
    </div>
  )
}
