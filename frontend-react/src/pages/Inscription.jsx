import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { inscrire, enregistrerSession } from '../api.js'
import ChampMotDePasse from '../components/ChampMotDePasse.jsx'

export default function Inscription() {
  const navigate = useNavigate()
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  
  async function soumettre(e) {
    e.preventDefault()
    setErreur('')

    const nomNormalise = nom.trim().replace(/\s+/g, ' ')
    if (nomNormalise.length < 2) {
      setErreur('Indiquez votre nom complet (au moins 2 caractères).')
      return
    }

    if (motDePasse !== confirmation) {
      setErreur('Les deux mots de passe ne correspondent pas.')
      return
    }

    if (motDePasse.length < 8 || !/[A-Z]/.test(motDePasse) || !/[a-z]/.test(motDePasse) || !/[0-9]/.test(motDePasse)) {
      setErreur('Choisissez un mot de passe de 8 caractères minimum avec une majuscule, une minuscule et un chiffre.')
      return
    }
    if (new TextEncoder().encode(motDePasse).length > 72) {
      setErreur('Le mot de passe ne doit pas dépasser 72 octets. Essayez une phrase plus courte.')
      return
    }

    setChargement(true)
    try {
      const session = await inscrire(nomNormalise, email, motDePasse, confirmation)
      enregistrerSession(session)
      navigate('/apprenant', { replace: true })
    } catch (err) {
      const details = err.details
      const champErrors = details?.fieldErrors ?? details?.field_errors
      const issueMessages = Array.isArray(details)
        ? details.map((issue) => issue?.message)
        : Array.isArray(details?.issues)
          ? details.issues.map((issue) => issue?.message)
          : []
      const messagesChamps = champErrors && typeof champErrors === 'object'
        ? Object.values(champErrors).flat().filter((message) => typeof message === 'string' && message.length > 0)
        : []
      const erreurChamp = [...messagesChamps, ...issueMessages].find(Boolean)
      if (erreurChamp) {
        setErreur(erreurChamp)
      } else if (err.code === 'VALIDATION_ERROR') {
        setErreur('Vérifiez votre nom, votre adresse e-mail et les règles du mot de passe affichées ci-dessous, puis réessayez.')
      } else {
        setErreur(err.message || 'La création du compte a échoué. Vérifiez les informations puis réessayez.')
      }
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="auth">
      <div className="side">
        <Link className="logo" to="/"><i aria-hidden="true">N</i>NetSchool</Link>
        <div>
          <h2 style={{ maxWidth: '14ch' }}>Le savoir sans frontières.</h2>
          <p style={{ marginTop: 12, maxWidth: '34ch' }}>Rejoignez une communauté qui partage le goût d’apprendre et de transmettre.</p>
        </div>
        <span />
      </div>
      <div className="form">
        <form onSubmit={soumettre}>
          <h1 style={{ fontSize: '2.2rem' }}>Créer un compte</h1>
          <p className="muted" style={{ margin: '6px 0 22px' }}>Gratuit, en moins d’une minute.</p>
          <div className="field">
            <label htmlFor="nom">Nom complet</label>
            <input id="nom" required minLength={2} maxLength={120} autoComplete="name" value={nom} onChange={(e) => setNom(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" required maxLength={190} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password">Mot de passe</label>
            <ChampMotDePasse
              id="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
            />
            <span className="sm muted">8 caractères minimum, avec une majuscule, une minuscule et un chiffre.</span>
          </div>
          <div className="field">
            <label htmlFor="password-confirmation">Confirmation du mot de passe</label>
            <ChampMotDePasse
              id="password-confirmation"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
            />
          </div>
          {erreur && <p role="alert" className="chip coral" style={{ display: 'block', marginBottom: 16, padding: '10px 14px' }}>{erreur}</p>}
          <button className="btn btn-sun btn-block" disabled={chargement}>{chargement ? 'Création…' : 'Créer mon compte'}</button>
          <p className="sm center muted" style={{ marginTop: 18 }}>Déjà inscrit ? <Link to="/login" style={{ color: 'var(--ink)', fontWeight: 700 }}>Se connecter</Link></p>
        </form>
      </div>
    </div>
  )
}
