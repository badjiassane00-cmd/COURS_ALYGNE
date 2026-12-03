import { Fragment, useEffect, useRef, useState } from 'react'
import {
  creerUtilisateur,
  listerUtilisateurs,
  modifierRoleUtilisateur,
  modifierStatutUtilisateur,
  obtenirEvenementsSecuriteUtilisateur,
  obtenirUtilisateur,
  revoquerSessionsUtilisateur,
} from '../api.js'
import ChampMotDePasse from './ChampMotDePasse.jsx'
import Pagination from './Pagination.jsx'

const FORMULAIRE_INITIAL = {
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  role: 'learner',
  is_active: true,
  email_verified: false,
}
const UTILISATEURS_PAR_PAGE = 10

function dateLisible(value) {
  if (!value) return 'Jamais'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date inconnue' : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export default function AdminUtilisateurs({ currentUserId, onTotalChange, onRoleTotalsChange }) {
  const [utilisateurs, setUtilisateurs] = useState([])
  const [pagination, setPagination] = useState({ page: 1, per_page: UTILISATEURS_PAR_PAGE, total: 0, total_pages: 0 })
  const [page, setPage] = useState(1)
  const [recherche, setRecherche] = useState('')
  const [rechercheAppliquee, setRechercheAppliquee] = useState('')
  const [erreurRecherche, setErreurRecherche] = useState('')
  const [roleFiltre, setRoleFiltre] = useState('')
  const [actifFiltre, setActifFiltre] = useState('')
  const [verifieFiltre, setVerifieFiltre] = useState('')
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  const [formulaireOuvert, setFormulaireOuvert] = useState(false)
  const [formulaire, setFormulaire] = useState(FORMULAIRE_INITIAL)
  const [creationEnCours, setCreationEnCours] = useState(false)
  const [rolesChoisis, setRolesChoisis] = useState({})
  const [actionEnCours, setActionEnCours] = useState('')
  const [detailOuvert, setDetailOuvert] = useState('')
  const [detail, setDetail] = useState(null)
  const [evenements, setEvenements] = useState([])
  const [chargementDetail, setChargementDetail] = useState(false)
  const [version, setVersion] = useState(0)
  const [confirmation, setConfirmation] = useState(null)
  const paginationHautRef = useRef(null)

  function changerPageEtRevenirALaPagination(nouvellePage) {
    setPage(nouvellePage)
    window.requestAnimationFrame(() => {
      paginationHautRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  useEffect(() => {
    if (!confirmation) return undefined
    function fermerAvecEchap(event) {
      if (event.key === 'Escape') setConfirmation(null)
    }
    window.addEventListener('keydown', fermerAvecEchap)
    return () => window.removeEventListener('keydown', fermerAvecEchap)
  }, [confirmation])

  useEffect(() => {
    let actif = true
    setChargement(true)
    setErreur('')
    const filtres = {
      page,
      per_page: UTILISATEURS_PAR_PAGE,
      ...(rechercheAppliquee ? { search: rechercheAppliquee } : {}),
      ...(roleFiltre ? { role: roleFiltre } : {}),
      ...(actifFiltre ? { is_active: actifFiltre === 'true' } : {}),
      ...(verifieFiltre ? { is_verified: verifieFiltre === 'true' } : {}),
    }
    listerUtilisateurs(filtres)
      .then((resultat) => {
        if (!actif) return
        setUtilisateurs(resultat.utilisateurs)
        setPagination(resultat.pagination ?? { page, per_page: UTILISATEURS_PAR_PAGE, total: resultat.utilisateurs.length, total_pages: 1 })
      })
      .catch((error) => { if (actif) setErreur(error.message) })
      .finally(() => { if (actif) setChargement(false) })
    return () => { actif = false }
  }, [page, rechercheAppliquee, roleFiltre, actifFiltre, verifieFiltre, version, onTotalChange])

  useEffect(() => {
    let actif = true
    Promise.all([
      listerUtilisateurs({ page: 1, per_page: 1 }),
      listerUtilisateurs({ page: 1, per_page: 1, role: 'learner' }),
      listerUtilisateurs({ page: 1, per_page: 1, role: 'teacher' }),
    ])
      .then(([tous, apprenants, formateurs]) => {
        if (actif) {
          onTotalChange?.(tous.pagination?.total ?? null)
          onRoleTotalsChange?.({ apprenants: apprenants.pagination?.total ?? null, formateurs: formateurs.pagination?.total ?? null })
        }
      })
      .catch(() => { if (actif) { onTotalChange?.(null); onRoleTotalsChange?.(null) } })
    return () => { actif = false }
  }, [version, onTotalChange, onRoleTotalsChange])

  useEffect(() => {
    const valeur = recherche.trim()
    if (!valeur) {
      setErreurRecherche('')
      setPage(1)
      setRechercheAppliquee('')
      return undefined
    }
    if (valeur.length < 3) {
      setErreurRecherche('La recherche démarre à partir de 3 caractères.')
      setPage(1)
      setRechercheAppliquee('')
      return undefined
    }
    setErreurRecherche('')
    const timer = window.setTimeout(() => {
      setPage(1)
      setRechercheAppliquee(valeur)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [recherche])

  async function creerCompte(event) {
    event.preventDefault()
    setErreur('')
    setMessage('')
    setCreationEnCours(true)
    try {
      const nouvelUtilisateur = await creerUtilisateur({
        ...formulaire,
        name: formulaire.name.trim(),
        email: formulaire.email.trim(),
      })
      setFormulaire(FORMULAIRE_INITIAL)
      setFormulaireOuvert(false)
      setRecherche('')
      setRechercheAppliquee('')
      setRoleFiltre('')
      setActifFiltre('')
      setVerifieFiltre('')
      setPage(1)
      setMessage(`Le compte de ${nouvelUtilisateur.name} a été créé.`)
      setVersion((current) => current + 1)
    } catch (error) {
      setErreur(error.message)
    } finally {
      setCreationEnCours(false)
    }
  }

  async function changerRole(utilisateur, role) {
    if (role === utilisateur.role) return
    setActionEnCours(`${utilisateur.id}:role`)
    setErreur('')
    setMessage('')
    try {
      const modifie = await modifierRoleUtilisateur(utilisateur.id, role)
      setUtilisateurs((liste) => liste.map((item) => item.id === modifie.id ? modifie : item))
      setMessage(`Le rôle de ${modifie.name} a été modifié. Ses sessions ont été révoquées.`)
    } catch (error) {
      setErreur(error.message)
    } finally {
      setActionEnCours('')
    }
  }

  async function changerStatut(utilisateur) {
    setActionEnCours(`${utilisateur.id}:active`)
    setErreur('')
    setMessage('')
    try {
      const modifie = await modifierStatutUtilisateur(utilisateur.id, !utilisateur.is_active)
      setUtilisateurs((liste) => liste.map((item) => item.id === modifie.id ? modifie : item))
      setMessage(modifie.is_active ? `Le compte de ${modifie.name} est activé.` : `Le compte de ${modifie.name} est désactivé et ses sessions ont été révoquées.`)
    } catch (error) {
      setErreur(error.message)
    } finally {
      setActionEnCours('')
    }
  }

  async function revoquerSessions(utilisateur) {
    setActionEnCours(`${utilisateur.id}:sessions`)
    setErreur('')
    setMessage('')
    try {
      const resultat = await revoquerSessionsUtilisateur(utilisateur.id)
      setMessage(resultat.message)
    } catch (error) {
      setErreur(error.message)
    } finally {
      setActionEnCours('')
    }
  }

  async function basculerDetails(id) {
    if (detailOuvert === id) {
      setDetailOuvert('')
      return
    }
    setDetailOuvert(id)
    setDetail(null)
    setEvenements([])
    setChargementDetail(true)
    try {
      const [fiche, journal] = await Promise.all([
        obtenirUtilisateur(id),
        obtenirEvenementsSecuriteUtilisateur(id),
      ])
      setDetail(fiche)
      setEvenements(journal)
    } catch (error) {
      setErreur(error.message)
    } finally {
      setChargementDetail(false)
    }
  }

  function appliquerRecherche(event) {
    event.preventDefault()
    const valeur = recherche.trim()
    if (valeur.length > 0 && valeur.length < 3) {
      setErreurRecherche('Entrez au moins 3 caractères, ou effacez le champ pour afficher tous les comptes.')
      return
    }
    setErreurRecherche('')
    setPage(1)
    setRechercheAppliquee(valeur)
  }

  const paginationUtilisateurs = <Pagination
    page={page}
    pageCount={Math.max(1, pagination.total_pages ?? 1)}
    total={pagination.total ?? 0}
    start={pagination.total ? (page - 1) * (pagination.per_page ?? UTILISATEURS_PAR_PAGE) + 1 : 0}
    end={Math.min(page * (pagination.per_page ?? UTILISATEURS_PAR_PAGE), pagination.total ?? 0)}
    onPageChange={changerPageEtRevenirALaPagination}
    label="utilisateurs"
  />

  return (
    <section className="admin-users" style={{ padding: 0 }}>
      <div className="bar" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.5rem' }}>Utilisateurs</h2>
          <p className="muted sm">{pagination.total} comptes · Gérez les accès et consultez l’activité de sécurité.</p>
        </div>
        <button className="btn btn-sun" type="button" onClick={() => { setErreur(''); setFormulaireOuvert((ouvert) => !ouvert) }}>
          {formulaireOuvert ? 'Fermer' : '+ Créer un utilisateur'}
        </button>
      </div>

      {erreur && <div role="alert" className="chip coral admin-notice"><span>{erreur}</span><button type="button" className="btn btn-ghost btn-sm" onClick={() => setVersion((current) => current + 1)}>Réessayer</button></div>}
      {message && <p role="status" className="chip teal admin-notice">{message}</p>}

      {formulaireOuvert && <form className="card admin-create-form" onSubmit={creerCompte}>
        <h3 style={{ marginBottom: 16 }}>Créer un compte utilisateur</h3>
        <div className="grid g2">
          <div className="field"><label htmlFor="admin-user-name">Nom complet</label><input id="admin-user-name" required minLength={2} maxLength={120} autoComplete="name" value={formulaire.name} onChange={(event) => setFormulaire({ ...formulaire, name: event.target.value })} /></div>
          <div className="field"><label htmlFor="admin-user-email">Adresse e-mail</label><input id="admin-user-email" type="email" required maxLength={190} autoComplete="email" value={formulaire.email} onChange={(event) => setFormulaire({ ...formulaire, email: event.target.value })} /></div>
          <div className="field"><label htmlFor="admin-user-password">Mot de passe initial</label><ChampMotDePasse id="admin-user-password" required minLength={8} maxLength={128} autoComplete="new-password" value={formulaire.password} onChange={(event) => setFormulaire({ ...formulaire, password: event.target.value })} /><span className="sm muted">8 caractères minimum, majuscule, minuscule et chiffre.</span></div>
          <div className="field"><label htmlFor="admin-user-confirm">Confirmer le mot de passe</label><ChampMotDePasse id="admin-user-confirm" required minLength={8} maxLength={128} autoComplete="new-password" value={formulaire.password_confirmation} onChange={(event) => setFormulaire({ ...formulaire, password_confirmation: event.target.value })} /></div>
          <div className="field"><label htmlFor="admin-user-role">Rôle</label><select id="admin-user-role" value={formulaire.role} onChange={(event) => setFormulaire({ ...formulaire, role: event.target.value })}><option value="learner">Apprenant</option><option value="teacher">Formateur</option><option value="admin">Administrateur</option></select></div>
          <div className="field admin-create-options"><label><input type="checkbox" checked={formulaire.is_active} onChange={(event) => setFormulaire({ ...formulaire, is_active: event.target.checked })} /> Compte actif</label><label><input type="checkbox" checked={formulaire.email_verified} onChange={(event) => setFormulaire({ ...formulaire, email_verified: event.target.checked })} /> Adresse e-mail vérifiée</label></div>
        </div>
        <button className="btn btn-sun" disabled={creationEnCours}>{creationEnCours ? 'Création…' : 'Créer le compte'}</button>
      </form>}

      <div className="card admin-user-tools">
        <form className="admin-user-search" onSubmit={appliquerRecherche}>
          <input type="search" aria-label="Rechercher un utilisateur" placeholder="Nom ou adresse e-mail (3 caractères minimum)" value={recherche} onChange={(event) => { setRecherche(event.target.value); if (event.target.value.trim().length === 0 || event.target.value.trim().length >= 3) setErreurRecherche('') }} />
          <button className="btn btn-dark" type="submit">Rechercher</button>
        </form>
        {erreurRecherche && <p className="search-hint" role="status">{erreurRecherche}</p>}
        <div className="admin-user-filters">
          <label>Rôle<select value={roleFiltre} onChange={(event) => { setPage(1); setRoleFiltre(event.target.value) }}><option value="">Tous</option><option value="admin">Administrateur</option><option value="teacher">Formateur</option><option value="learner">Apprenant</option></select></label>
          <label>Compte<select value={actifFiltre} onChange={(event) => { setPage(1); setActifFiltre(event.target.value) }}><option value="">Tous</option><option value="true">Actif</option><option value="false">Désactivé</option></select></label>
          <label>E-mail<select value={verifieFiltre} onChange={(event) => { setPage(1); setVerifieFiltre(event.target.value) }}><option value="">Tous</option><option value="true">Vérifié</option><option value="false">Non vérifié</option></select></label>
        </div>
      </div>

      <div ref={paginationHautRef} className="admin-users-pagination-anchor">{paginationUtilisateurs}</div>
      <div className="card tw admin-user-table" aria-busy={chargement}>
        {chargement ? <p className="muted">Chargement des comptes…</p> : utilisateurs.length === 0 ? <p className="muted">Aucun utilisateur ne correspond à ces critères.</p> : (
          <table>
            <thead><tr><th>Utilisateur</th><th>Rôle</th><th>Compte</th><th>E-mail</th><th>Dernière connexion</th><th>Actions</th></tr></thead>
            <tbody>{utilisateurs.map((utilisateur) => {
              const estSoiMeme = utilisateur.id === currentUserId
              const roleChoisi = rolesChoisis[utilisateur.id] ?? utilisateur.role
              return <Fragment key={utilisateur.id}>
                <tr>
                  <td><strong>{utilisateur.name}</strong><br /><span className="sm muted">{utilisateur.email}</span></td>
                  <td><div className="admin-role-control"><select aria-label={`Rôle de ${utilisateur.name}`} disabled={estSoiMeme || actionEnCours === `${utilisateur.id}:role`} value={roleChoisi} onChange={(event) => setRolesChoisis({ ...rolesChoisis, [utilisateur.id]: event.target.value })}><option value="admin">Admin</option><option value="teacher">Formateur</option><option value="learner">Apprenant</option></select><button type="button" className="btn btn-ghost btn-sm" disabled={estSoiMeme || roleChoisi === utilisateur.role || actionEnCours === `${utilisateur.id}:role`} onClick={() => setConfirmation({ type: 'role', utilisateur, role: roleChoisi })}>Appliquer</button></div></td>
                  <td><span className={`chip ${utilisateur.is_active ? 'teal' : 'coral'}`}>{utilisateur.is_active ? 'Actif' : 'Désactivé'}</span></td>
                  <td><span className={`chip ${utilisateur.email_verified ? 'teal' : 'sky'}`}>{utilisateur.email_verified ? 'Vérifié' : 'Non vérifié'}</span></td>
                  <td>{dateLisible(utilisateur.last_login_at)}</td>
                  <td><div className="admin-row-actions"><button type="button" className="btn btn-ghost btn-sm" onClick={() => basculerDetails(utilisateur.id)}>{detailOuvert === utilisateur.id ? 'Masquer' : 'Détails'}</button><button type="button" className="btn btn-ghost btn-sm" disabled={estSoiMeme || actionEnCours === `${utilisateur.id}:active`} onClick={() => setConfirmation({ type: 'active', utilisateur })}>{utilisateur.is_active ? 'Désactiver' : 'Activer'}</button><button type="button" className="btn btn-ghost btn-sm" disabled={estSoiMeme || actionEnCours === `${utilisateur.id}:sessions`} onClick={() => setConfirmation({ type: 'sessions', utilisateur })}>Révoquer sessions</button></div></td>
                </tr>
                {detailOuvert === utilisateur.id && <tr><td className="admin-detail-cell" colSpan="6">
                  {chargementDetail ? <p className="muted">Chargement de la fiche et du journal…</p> : detail?.id !== utilisateur.id ? <p className="muted">Aucun détail à afficher.</p> : <div className="admin-detail-grid">
                    <div><h3>Fiche du compte</h3><p><strong>Créé le :</strong> {dateLisible(detail.created_at)}</p><p><strong>Adresse vérifiée le :</strong> {dateLisible(detail.email_verified_at)}</p><p><strong>Compte :</strong> {detail.is_active ? 'Actif' : 'Désactivé'}</p></div>
                    <div><h3>Événements de sécurité</h3>{evenements.length ? <ul>{evenements.slice(0, 8).map((event) => <li key={event.id}><strong>{event.type}</strong> · {event.status} · {dateLisible(event.created_at)}{event.ip_address ? ` · ${event.ip_address}` : ''}</li>)}</ul> : <p className="muted">Aucun événement enregistré.</p>}</div>
                  </div>}
                </td></tr>}
              </Fragment>
            })}</tbody>
          </table>
        )}
      </div>

      {paginationUtilisateurs}
      <p className="sm muted admin-self-note">Pour éviter de perdre l’accès à l’administration, les actions sur votre propre rôle, compte et sessions sont désactivées.</p>
      {confirmation && <div className="admin-confirm-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmation(null) }}>
        <section className="admin-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-confirm-title" aria-describedby="admin-confirm-description">
          <span className="section-kicker">CONFIRMATION DE SÉCURITÉ</span>
          <h3 id="admin-confirm-title">{confirmation.type === 'role' ? 'Modifier le rôle ?' : confirmation.type === 'active' ? (confirmation.utilisateur.is_active ? 'Désactiver ce compte ?' : 'Réactiver ce compte ?') : 'Révoquer les sessions ?'}</h3>
          <p id="admin-confirm-description" className="muted">{confirmation.type === 'role'
            ? `Le rôle de ${confirmation.utilisateur.name} passera à « ${{ admin: 'Administrateur', teacher: 'Formateur', learner: 'Apprenant' }[confirmation.role]} ». Les sessions en cours seront révoquées.`
            : confirmation.type === 'active'
              ? confirmation.utilisateur.is_active ? `${confirmation.utilisateur.name} ne pourra plus se connecter. Ses sessions seront révoquées.` : `${confirmation.utilisateur.name} pourra de nouveau se connecter.`
              : `Toutes les sessions de ${confirmation.utilisateur.name} seront fermées. Cette personne devra se reconnecter.`}</p>
          <div className="admin-confirm-actions">
            <button type="button" className="btn btn-ghost" autoFocus onClick={() => setConfirmation(null)}>Annuler</button>
            <button type="button" className="btn btn-sun" onClick={async () => {
              const action = confirmation
              setConfirmation(null)
              if (action.type === 'role') await changerRole(action.utilisateur, action.role)
              else if (action.type === 'active') await changerStatut(action.utilisateur)
              else await revoquerSessions(action.utilisateur)
            }}>Confirmer</button>
          </div>
        </section>
      </div>}
    </section>
  )
}
