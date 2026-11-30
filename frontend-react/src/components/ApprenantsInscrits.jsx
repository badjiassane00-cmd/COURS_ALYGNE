import { useState } from 'react'
import { obtenirApprenantsCours } from '../api.js'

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
    <div style={{ marginTop: 16 }}>
      <button className="btn btn-ghost btn-block" type="button" aria-expanded={ouvert} onClick={basculerListe}>
        {ouvert ? 'Masquer les apprenants' : 'Voir les apprenants inscrits'}
      </button>
      {ouvert && <div style={{ marginTop: 12 }}>
        {chargement && <p className="sm muted">Chargement des apprenants…</p>}
        {erreur && <p className="chip coral" role="alert" style={{ display: 'block', padding: '10px 12px' }}>{erreur}</p>}
        {!chargement && !erreur && charge && apprenants.length === 0 && <p className="sm muted">Aucun apprenant n’est inscrit à ce cours.</p>}
        {!chargement && !erreur && apprenants.length > 0 && <div className="tw">
          <table>
            <thead><tr><th>Apprenant</th><th>E-mail</th><th>Inscription</th></tr></thead>
            <tbody>{apprenants.map((inscription) => <tr key={inscription.id}>
              <td>{inscription.learner?.name || 'Nom indisponible'}</td>
              <td>{inscription.learner?.email || '—'}</td>
              <td>{dateInscription(inscription.enrolled_at)}</td>
            </tr>)}</tbody>
          </table>
        </div>}
      </div>}
    </div>
  )
}
