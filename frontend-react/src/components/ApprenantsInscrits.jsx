import { useState } from 'react'
import { obtenirApprenantsCours } from '../api.js'
import usePagination from '../hooks/usePagination.js'
import Pagination from './Pagination.jsx'

function dateInscription(date) {
  if (!date) return 'Date inconnue'
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(date))
}

export default function ApprenantsInscrits({ courseId }) {
  const [ouvert, setOuvert] = useState(false)
  const [apprenants, setApprenants] = useState([])
  const [charge, setCharge] = useState(false)
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')
  const pagination = usePagination(apprenants, 5)

  async function basculerListe() {
    if (ouvert) {
      setOuvert(false)
      return
    }
    setOuvert(true)
    if (charge) return

    setErreur('')
    setChargement(true)
    try {
      setApprenants(await obtenirApprenantsCours(courseId))
      setCharge(true)
    } catch (error) {
      setErreur(error.message)
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="enrolled-learners" style={{ marginTop: 16 }}>
      <button className="btn btn-ghost btn-block" type="button" aria-expanded={ouvert} onClick={basculerListe}>
        {ouvert ? 'Masquer les apprenants' : `Voir les apprenants inscrits${charge ? ` (${apprenants.length})` : ''}`}
      </button>
      {ouvert && <div className="enrolled-learners-content" style={{ marginTop: 12 }} aria-live="polite" aria-busy={chargement}>
        {chargement && <p className="sm muted">Chargement des apprenants…</p>}
        {erreur && <p className="chip coral" role="alert" style={{ display: 'block', padding: '10px 12px' }}>{erreur}</p>}
        {!chargement && !erreur && charge && apprenants.length > 0 && <p className="sm muted">L’avancement individuel n’est pas disponible dans cet espace pour le moment.</p>}
        {!chargement && !erreur && charge && apprenants.length === 0 && <p className="sm muted">Aucun apprenant n’est inscrit à ce cours.</p>}
        {!chargement && !erreur && apprenants.length > 0 && <div className="tw enrolled-learners-table">
          <table><caption className="sr-only">Apprenants inscrits au cours</caption>
            <thead><tr><th>Apprenant</th><th>E-mail</th><th>Inscription</th></tr></thead>
            <tbody>{pagination.items.map((inscription) => <tr key={inscription.id}>
              <td>{inscription.learner?.name || 'Nom indisponible'}</td>
              <td>{inscription.learner?.email || '—'}</td>
              <td>{dateInscription(inscription.enrolled_at)}</td>
            </tr>)}</tbody>
          </table>
        </div>}
        {!chargement && !erreur && <Pagination {...pagination} onPageChange={pagination.setPage} label="apprenants" />}
      </div>}
    </div>
  )
}
