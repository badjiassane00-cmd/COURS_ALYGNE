import { Route, Routes } from 'react-router-dom'
import MiseEnPagePublique from '../components/MiseEnPagePublique.jsx'
import Garde from './Garde.jsx'
import { routes } from './routes.jsx'

export default function RoutageApp() {
  return (
    <Routes>
      {routes.map(({ path, element, acces, roles, miseEnPage }) => {
        const page = miseEnPage === 'public' ? <MiseEnPagePublique>{element}</MiseEnPagePublique> : element
        return <Route key={path} path={path} element={<Garde acces={acces} roles={roles}>{page}</Garde>} />
      })}
    </Routes>
  )
}
