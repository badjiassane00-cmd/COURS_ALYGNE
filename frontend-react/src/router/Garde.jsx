import { Navigate } from 'react-router-dom'
import { roleActuel, estConnecte } from '../api.js'
import { ACCUEIL_PAR_ROLE } from './roles.js'

export default function Garde({ acces, roles, children }) {
  const connecte = estConnecte()
  const role = roleActuel()
  const accueil = ACCUEIL_PAR_ROLE[role] ?? '/'

  if (acces === 'invite' && connecte) return <Navigate to={accueil} replace />
  if (acces === 'connecte' && !connecte) {
    return <Navigate to="/login" replace />
  }
  if (acces === 'connecte' && roles && !roles.includes(role)) return <Navigate to={accueil} replace />
  return children 
}
