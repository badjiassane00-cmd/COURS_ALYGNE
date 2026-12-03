import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { modifierMonEmail, modifierMonProfil, obtenirMonProfil, obtenirSignaturePhotoProfil, supprimerSession } from '../api.js'
import ChampMotDePasse from '../components/ChampMotDePasse.jsx'
import { ACCUEIL_PAR_ROLE } from '../router/roles.js'

const PHOTO_MAX_BYTES = 5 * 1024 * 1024
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function Profil() {
  const navigate = useNavigate()
  const photoInput = useRef(null)
  const [profil, setProfil] = useState(null)
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [nouvelEmail, setNouvelEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [photo, setPhoto] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [envoiPhoto, setEnvoiPhoto] = useState(false)
  const [envoiEmail, setEnvoiEmail] = useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  const photoLocale = useMemo(() => photo ? URL.createObjectURL(photo) : '', [photo])

  useEffect(() => () => { if (photoLocale) URL.revokeObjectURL(photoLocale) }, [photoLocale])

  useEffect(() => {
    let actif = true
    obtenirMonProfil()
      .then((user) => {
        if (!actif) return
        setProfil(user)
        setNom(user.name || '')
        setEmail(user.email || '')
      })
      .catch((error) => { if (actif) setErreur(error.message) })
      .finally(() => { if (actif) setChargement(false) })
    return () => { actif = false }
  }, [])

  async function enregistrerProfil(event) {
    event.preventDefault()
    setErreur('')
    setMessage('')
    setEnregistrement(true)
    try {
      const user = await modifierMonProfil({ name: nom.trim() })
      setProfil((current) => ({ ...current, ...user }))
      setMessage('Votre nom a été enregistré.')
    } catch (error) {
      setErreur(error.message)
    } finally {
      setEnregistrement(false)
    }
  }

  function annulerModificationsProfil() {
    setNom(profil?.name || '')
    setErreur('')
    setMessage('')
  }

  async function envoyerPhoto(file) {
    setErreur('')
    setMessage('')
    if (!file) return
    if (!PHOTO_TYPES.includes(file.type)) {
      setErreur('Choisissez une image JPG, PNG ou WebP.')
      return
    }
    if (file.size > PHOTO_MAX_BYTES) {
      setErreur('La photo doit faire 5 Mo ou moins.')
      return
    }

    setEnvoiPhoto(true)
    try {
      const signature = await obtenirSignaturePhotoProfil()
      const formData = new FormData()
      formData.append('file', file)
      for (const key of ['api_key', 'timestamp', 'folder', 'public_id', 'overwrite', 'transformation', 'signature']) {
        formData.append(key, String(signature[key]))
      }
      const reponse = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloud_name)}/image/upload`, {
        method: 'POST',
        body: formData,
      })
      const resultat = await reponse.json().catch(() => ({}))
      if (!reponse.ok || !resultat.secure_url) {
        throw new Error(resultat.error?.message || 'Le téléversement de la photo a échoué.')
      }
      const user = await modifierMonProfil({ avatar_url: resultat.secure_url })
      setProfil((current) => ({ ...current, ...user }))
      setPhoto(null)
      setMessage('Votre photo de profil a été mise à jour.')
    } catch (error) {
      setErreur(error.message)
    } finally {
      setEnvoiPhoto(false)
    }
  }

  async function retirerPhoto() {
    setErreur('')
    setMessage('')
    setEnvoiPhoto(true)
    try {
      const user = await modifierMonProfil({ avatar_url: null })
      setProfil((current) => ({ ...current, ...user }))
      setPhoto(null)
      setMessage('Votre photo a été retirée.')
    } catch (error) {
      setErreur(error.message)
    } finally {
      setEnvoiPhoto(false)
    }
  }

  async function changerAdresseEmail(event) {
    event.preventDefault()
    setErreur('')
    setMessage('')
    setEnvoiEmail(true)
    try {
      const resultat = await modifierMonEmail(nouvelEmail.trim(), motDePasse)
      supprimerSession()
      navigate('/login', { replace: true, state: { message: resultat.message || 'Adresse modifiée. Vérifiez votre boîte e-mail avant de vous reconnecter.' } })
    } catch (error) {
      setErreur(error.message)
      setEnvoiEmail(false)
    }
  }

  const role = profil?.role
  const initials = (nom || email || 'NS').trim().split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  const retour = ACCUEIL_PAR_ROLE[role] || '/'

  return <main className="profile-page">
    <header className="profile-page-header">
      <Link className="profile-back-link" to={retour}>← Retour à mon espace</Link>
      <span className="section-kicker">COMPTE PERSONNEL</span>
      <h1>Mon profil</h1>
      <p className="muted">Modifiez vos coordonnées et votre photo de profil.</p>
    </header>

    {erreur && <p role="alert" className="chip coral profile-notice">{erreur}</p>}
    {message && <p role="status" className="chip teal profile-notice">{message}</p>}
    {chargement ? <p className="muted">Chargement du profil…</p> : <div className="profile-grid">
      <section className="card profile-card">
        <h2>Photo de profil</h2>
        <p className="muted">Choisissez une image JPG, PNG ou WebP de 5 Mo maximum.</p>
        <div className="profile-photo-row">
          <div className="profile-photo-preview">{photoLocale || profil?.avatar_url
            ? <img src={photoLocale || profil.avatar_url} alt="Aperçu de la photo de profil" />
            : <span>{initials}</span>}</div>
          <div className="profile-photo-actions">
            <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) { setPhoto(file); void envoyerPhoto(file) } event.target.value = '' }} />
            <button type="button" className="btn btn-sun" disabled={envoiPhoto || !profil?.avatar_upload_enabled} onClick={() => photoInput.current?.click()}>{envoiPhoto ? 'Envoi…' : !profil?.avatar_upload_enabled ? 'Stockage à configurer' : 'Choisir une photo'}</button>
            {profil?.avatar_url && <button type="button" className="btn btn-ghost" disabled={envoiPhoto} onClick={retirerPhoto}>Retirer la photo</button>}
          </div>
        </div>
        {!profil?.avatar_upload_enabled && <p className="sm muted profile-storage-note">Le stockage des photos doit être configuré pour activer l’envoi. <a href="https://cloudinary.com/users/register_free" target="_blank" rel="noreferrer">Créer un compte</a>.</p>}
      </section>

      <section className="card profile-card">
        <h2>Coordonnées</h2>
        <form className="profile-form" onSubmit={enregistrerProfil}>
          <label className="field">Nom complet<input required minLength={2} maxLength={120} autoComplete="name" value={nom} onChange={(event) => setNom(event.target.value)} /></label>
          <label className="field">Adresse e-mail<input type="email" value={email} readOnly aria-describedby="profile-email-help" /></label>
          <p id="profile-email-help" className="sm muted">Pour modifier l’adresse, utilisez la section sécurisée ci-dessous.</p>
          <div className="profile-form-actions">
            <button className="btn btn-sun" disabled={enregistrement}>{enregistrement ? 'Enregistrement…' : 'Enregistrer'}</button>
            <button type="button" className="btn btn-ghost" disabled={enregistrement} onClick={annulerModificationsProfil}>Annuler</button>
          </div>
        </form>
      </section>

      <section className="card profile-card profile-email-card">
        <h2>Modifier l’adresse e-mail</h2>
        <p className="muted">Votre mot de passe actuel est demandé. Vous devrez vérifier la nouvelle adresse puis vous reconnecter.</p>
        <form className="profile-form" onSubmit={changerAdresseEmail}>
          <label className="field">Nouvelle adresse<input type="email" required autoComplete="email" value={nouvelEmail} onChange={(event) => setNouvelEmail(event.target.value)} /></label>
          <label className="field">Mot de passe actuel<ChampMotDePasse required autoComplete="current-password" value={motDePasse} onChange={(event) => setMotDePasse(event.target.value)} /></label>
          <button className="btn btn-ghost" disabled={envoiEmail}>{envoiEmail ? 'Modification…' : 'Modifier mon adresse'}</button>
        </form>
      </section>
    </div>}
  </main>
}
