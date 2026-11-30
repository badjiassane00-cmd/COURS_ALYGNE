import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { verifierAdresseEmail } from '../api.js'
import { ACCUEIL_PAR_ROLE } from '../router/roles.js'
import { roleActuel, estConnecte } from '../api.js'

export default function VerificationEmail() {
  const [parametres] = useSearchParams()
  const token = parametres.get('token')
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(Boolean(token))
  const [reussi, setReussi] = useState(false)

  useEffect(() => {
    if (!token) {
      setErreur('Le lien de vérification ne contient pas de token.')
      return
    }

    verifierAdresseEmail(token)
      .then((resultat) => {
        setMessage(resultat.message || 'Votre adresse e-mail a été vérifiée.')
        setReussi(true)
      })
      .catch((error) => setErreur(error.message))
      .finally(() => setChargement(false))
  }, [token])

  const destination = estConnecte()
    ? ACCUEIL_PAR_ROLE[roleActuel()] ?? '/'
    : '/login'

  return (
    <section>
      <div className="wrap">
        <div className={`card verification-card${reussi ? ' is-success' : erreur ? ' is-error' : ''}`} style={{ maxWidth: 560, margin: '40px auto', textAlign: 'center' }}>
          <span className="section-kicker">NETSCHOOL · SÉCURITÉ DU COMPTE</span>
          <h1 style={{ fontSize: '2rem' }}>Vérification de l’adresse e-mail</h1>
          {chargement && <p className="muted" style={{ marginTop: 16 }} role="status" aria-live="polite">Vérification en cours…</p>}
          {erreur && <p role="alert" className="chip coral" style={{ display: 'block', marginTop: 16, padding: '10px 14px' }}>{erreur}</p>}
          {reussi && <p className="chip teal" style={{ display: 'block', marginTop: 16, padding: '10px 14px' }}>{message}</p>}
          {reussi && <Link className="btn btn-sun" style={{ marginTop: 20 }} to={destination}>Continuer</Link>}
          {erreur && <Link className="btn btn-ghost" style={{ marginTop: 20 }} to="/login">Retour à la connexion</Link>}
        </div>
      </div>
    </section>
  )
}
