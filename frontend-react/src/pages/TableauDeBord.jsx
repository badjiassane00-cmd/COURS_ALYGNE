import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  creerCours,
  publierCours as publierCoursApi,
  obtenirMesCoursGeres,
  obtenirMesInscriptions,
  obtenirMonProfil,
  renvoyerLienVerification,
  roleActuel,
  modifierCours as modifierCoursApi,
  supprimerCours as supprimerCoursApi,
  deconnecter,
} from '../api.js'
import { adapterCours, lireCoursRecemmentConsultes } from '../data/cours.js'
import LiveCours from '../components/LiveCours.jsx'
import ApprenantsInscrits from '../components/ApprenantsInscrits.jsx'
import AdminUtilisateurs from '../components/AdminUtilisateurs.jsx'
import EditeurContenuCours from '../components/EditeurContenuCours.jsx'
import usePagination from '../hooks/usePagination.js'
import Pagination from '../components/Pagination.jsx'

function progressionMoyenne(progres = []) {
  const valeurs = (Array.isArray(progres) ? progres : [])
    .filter((lecon) => lecon && typeof lecon === 'object')
    .map((lecon) => Number(lecon.progress_percent)).filter(Number.isFinite)
  if (valeurs.length === 0) return 0
  return Math.round(valeurs.reduce((total, valeur) => total + valeur, 0) / valeurs.length)
}

function listeDepuis(reponse, proprietes) {
  if (Array.isArray(reponse)) return reponse
  if (!reponse || typeof reponse !== 'object') return []
  for (const propriete of proprietes) {
    if (Array.isArray(reponse[propriete])) return reponse[propriete]
  }
  return reponse.data && reponse.data !== reponse ? listeDepuis(reponse.data, proprietes) : []
}

function normaliserInscriptions(reponse) {
  return listeDepuis(reponse, ['inscriptions', 'enrollments', 'items'])
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const cours = item.course && typeof item.course === 'object' ? item.course
        : item.cours && typeof item.cours === 'object' ? item.cours : null
      return { ...item, course: cours, course_id: item.course_id ?? cours?.id ?? '', progress: Array.isArray(item.progress) ? item.progress : [] }
    })
    .filter((item) => item.course)
}

function normaliserCours(reponse) {
  return listeDepuis(reponse, ['courses', 'cours', 'items']).filter((item) => item && typeof item === 'object')
}

function imageInvalide(event) {
  event.currentTarget.parentElement.classList.remove('has-image')
  event.currentTarget.remove()
}

export default function TableauDeBord({ titre }) {
  const role = roleActuel()
  const navigate = useNavigate()
  const location = useLocation()
  const [profil, setProfil] = useState(null)
  const [inscriptions, setInscriptions] = useState([])
  const [coursGeres, setCoursGeres] = useState([])
  const [nombreUtilisateurs, setNombreUtilisateurs] = useState(null)
  const [totauxRoles, setTotauxRoles] = useState(null)
  const [erreur, setErreur] = useState('')
  const [messageVerification, setMessageVerification] = useState('')
  const [erreurVerification, setErreurVerification] = useState('')
  const [envoiVerification, setEnvoiVerification] = useState(false)
  const [chargement, setChargement] = useState(true)
  const [recherche, setRecherche] = useState('')
  const [rechercheAppliquee, setRechercheAppliquee] = useState('')
  const [formulaireCoursOuvert, setFormulaireCoursOuvert] = useState(false)
  const [coursEnEdition, setCoursEnEdition] = useState(null)
  const [enregistrementCours, setEnregistrementCours] = useState(false)
  const [erreurCours, setErreurCours] = useState('')
  const [formulaireCours, setFormulaireCours] = useState({ title: '', category: '', description: '', imgUrl: '' })
  const formulaireCoursRef = useRef(null)
  const coursPublies = coursGeres.filter((cours) => cours.published).length
  const coursBrouillons = coursGeres.length - coursPublies
  const progressionApprenant = inscriptions.length
    ? Math.round(inscriptions.reduce((total, inscription) => total + progressionMoyenne(inscription.progress), 0) / inscriptions.length)
    : 0
  const leconsTerminees = inscriptions.reduce((total, inscription) => total + inscription.progress.filter((lecon) => lecon && Number(lecon.progress_percent) >= 100).length, 0)
  const coursRecents = new Map(lireCoursRecemmentConsultes().map((item, index) => [item.id, index]))
  const inscriptionsTriees = [...inscriptions].sort((a, b) => (coursRecents.get(a.course_id) ?? Infinity) - (coursRecents.get(b.course_id) ?? Infinity))
  const coursInscritsFiltres = inscriptionsTriees.filter((inscription) => {
    if (!rechercheAppliquee) return true
    const cours = adapterCours(inscription.course)
    return `${cours.titre} ${cours.formateur} ${cours.categorie}`.toLocaleLowerCase('fr').includes(rechercheAppliquee.toLocaleLowerCase('fr'))
  })
  const coursGeresFiltres = coursGeres.filter((cours) => {
    if (!rechercheAppliquee) return true
    return `${cours.title} ${cours.category} ${cours.description} ${cours.teacher?.name ?? ''}`.toLocaleLowerCase('fr').includes(rechercheAppliquee.toLocaleLowerCase('fr'))
  })
  const paginationInscriptions = usePagination(coursInscritsFiltres, 6)
  const paginationCours = usePagination(coursGeresFiltres, 6)
  const indicateurs = role === 'learner'
    ? [{ label: 'Formations suivies', valeur: inscriptions.length, icone: '▣' }, { label: 'Leçons terminées', valeur: leconsTerminees, icone: '✓' }, { label: 'Progression moyenne', valeur: `${progressionApprenant}%`, icone: '↗' }]
    : role === 'teacher'
      ? [{ label: 'Formations créées', valeur: coursGeres.length, icone: '▣' }, { label: 'Publiées', valeur: coursPublies, icone: '◉' }, { label: 'Brouillons', valeur: coursBrouillons, icone: '✎' }]
      : role === 'admin'
        ? [{ label: 'Utilisateurs', valeur: nombreUtilisateurs, icone: '◎' }, { label: 'Formations', valeur: coursGeres.length, icone: '▣' }]
        : []

  useEffect(() => {
    async function chargerEspace() {
      setErreur('')
      setChargement(true)
      try {
        const profilCharge = await obtenirMonProfil()
        setProfil(profilCharge)

        if (profilCharge.email_verification_required && !profilCharge.email_verified) {
          return
        }

        if (role === 'learner') {
          setInscriptions(normaliserInscriptions(await obtenirMesInscriptions()))
        } else if (role === 'teacher') {
          setCoursGeres(normaliserCours(await obtenirMesCoursGeres()))
        } else if (role === 'admin') {
          setCoursGeres(normaliserCours(await obtenirMesCoursGeres()))
        }
      } catch (error) {
        setErreur(error.message)
      } finally {
        setChargement(false)
      }
    }

    chargerEspace()
  }, [role])

  useEffect(() => {
    const valeur = recherche.trim()
    if (!valeur) {
      setRechercheAppliquee('')
      return undefined
    }
    if (valeur.length < 3) {
      setRechercheAppliquee('')
      return undefined
    }
    const timer = window.setTimeout(() => setRechercheAppliquee(valeur), 250)
    return () => window.clearTimeout(timer)
  }, [recherche])

  useEffect(() => {
    paginationInscriptions.setPage(1)
    paginationCours.setPage(1)
  // Reset pagination when the visible result set changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rechercheAppliquee])

  async function quitterEspace() {
    try { await deconnecter() } catch { /* la session locale est également supprimée par l'API */ }
    navigate('/login', { replace: true })
  }

  const navigationEspace = role === 'learner'
    ? [{ href: '#overview', label: 'Accueil', icon: '⌂' }, { href: '#formations', label: 'Mes cours', icon: '▣' }, { href: '/cours', label: 'Catalogue', icon: '⌕' }]
    : role === 'teacher'
      ? [{ href: '#overview', label: 'Accueil', icon: '⌂' }, { href: '#formations', label: 'Formations', icon: '▣' }, { href: '#directs', label: 'Directs', icon: '◉' }]
      : [{ href: '#overview', label: 'Accueil', icon: '⌂' }, { href: '#utilisateurs', label: 'Utilisateurs', icon: '◎' }, { href: '#formations', label: 'Formations', icon: '▣' }]
  navigationEspace.push({ href: '/profil', label: 'Profil', icon: '☺' })
  const nomProfil = typeof profil?.name === 'string' ? profil.name.trim() : ''
  const nomTitre = typeof titre === 'string' ? titre.trim() : ''
  const nomAffiche = nomProfil || nomTitre || 'Mon profil'
  const prenomAffiche = nomProfil.split(/\s+/).filter(Boolean)[0]
  const initialesProfil = nomAffiche.split(/\s+/).filter(Boolean).map((partie) => partie[0]).join('').slice(0, 2).toUpperCase() || 'NS'

  useEffect(() => {
    if (!formulaireCoursOuvert) return
    const frame = window.requestAnimationFrame(() => {
      formulaireCoursRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      document.getElementById('nouveau-cours-titre')?.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [formulaireCoursOuvert])

  async function renvoyerEmail() {
    setErreurVerification('')
    setMessageVerification('')
    setEnvoiVerification(true)
    try {
      const resultat = await renvoyerLienVerification()
      setMessageVerification(resultat.message || 'Un nouveau lien de vérification a été envoyé.')
    } catch (error) {
      setErreurVerification(error.message)
    } finally {
      setEnvoiVerification(false)
    }
  }

  async function ajouterCours(event) {
    event.preventDefault()
    setErreurCours('')
    setEnregistrementCours(true)
    try {
      const donneesCours = {
        title: formulaireCours.title.trim(),
        category: formulaireCours.category.trim() || null,
        description: formulaireCours.description.trim() || null,
        imgUrl: formulaireCours.imgUrl.trim() || null,
      }
      if (coursEnEdition) {
        await modifierCoursApi(coursEnEdition, donneesCours)
        // Le PATCH peut renvoyer un objet partiel ; recharger la liste maintient
        // le formulaire, les modules et la carte du cours cohérents.
        setCoursGeres(normaliserCours(await obtenirMesCoursGeres()))
      } else {
        const cours = await creerCours(donneesCours)
        setCoursGeres((coursActuels) => [cours, ...coursActuels])
      }
      setFormulaireCours({ title: '', category: '', description: '', imgUrl: '' })
      setCoursEnEdition(null)
      setFormulaireCoursOuvert(false)
    } catch (error) {
      setErreurCours(error.message)
    } finally {
      setEnregistrementCours(false)
    }
  }

  function editerCours(cours) {
    setErreurCours('')
    setCoursEnEdition(cours.id)
    setFormulaireCours({
      title: cours.title ?? '',
      category: cours.category ?? '',
      description: cours.description ?? '',
      imgUrl: cours.img_url ?? cours.imgUrl ?? '',
    })
    setFormulaireCoursOuvert(true)
  }

  async function supprimerCours(id) {
    setErreurCours('')
    if (!window.confirm('Supprimer ce cours ? Il ne sera plus visible dans le catalogue.')) return
    try {
      await supprimerCoursApi(id)
      setCoursGeres((coursActuels) => coursActuels.filter((cours) => cours.id !== id))
    } catch (error) {
      setErreurCours(error.message)
    }
  }

  async function publierCoursEnregistre(id) {
    setErreurCours('')
    try {
      const coursPublie = await publierCoursApi(id)
      setCoursGeres((coursActuels) => coursActuels.map((cours) => cours.id === id ? coursPublie : cours))
    } catch (error) {
      setErreurCours(error.message)
    }
  }

  return (
    <div className={`dashboard-shell dashboard-role-${role}`}>
      <aside className="dashboard-sidebar" aria-label="Navigation de l’espace">
        <Link className="dashboard-brand" to="/"><span>N</span><strong>NetSchool</strong></Link>
        <p className="dashboard-sidebar-label">ESPACE DE TRAVAIL</p>
        <nav className="dashboard-side-nav">
          {navigationEspace.map((item) => {
            const active = item.href === '/profil'
              ? location.pathname === '/profil'
              : item.href === '/cours'
                ? location.pathname === '/cours'
                : location.hash === item.href || (!location.hash && item.href === '#overview')
            const contenu = <><i aria-hidden="true">{item.icon}</i><span>{item.label}</span></>
            return item.href.startsWith('/')
              ? <Link key={item.href} className={active ? 'is-active' : undefined} to={item.href} aria-current={active ? 'page' : undefined}>{contenu}</Link>
              : <a key={item.href} className={active ? 'is-active' : undefined} href={item.href} aria-current={active ? 'location' : undefined}>{contenu}</a>
          })}
        </nav>
        <div className="dashboard-sidebar-bottom">
          <Link className="dashboard-sidebar-profile dashboard-profile-link" to="/profil"><span>{profil?.avatar_url ? <img className="dashboard-avatar-image" src={profil.avatar_url} alt="" /> : initialesProfil}</span><div><strong>{nomAffiche}</strong><small>Modifier mon profil</small></div></Link>
          <button type="button" onClick={quitterEspace}><i aria-hidden="true">↪</i>Se déconnecter</button>
        </div>
      </aside>
      <main className="dashboard-main" id="overview">
        <header className="dashboard-topbar">
          <label className="dashboard-search"><span aria-hidden="true">⌕</span><input aria-label="Rechercher dans cet espace" value={recherche} onChange={(event) => setRecherche(event.target.value)} placeholder={role === 'admin' ? 'Rechercher une formation…' : 'Rechercher un cours…'} /><kbd>⌘ K</kbd></label>
          <div className="dashboard-topbar-right"><span className="dashboard-topbar-date">{new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</span><Link className="dashboard-profile-chip dashboard-profile-link" to="/profil"><span>{profil?.avatar_url ? <img className="dashboard-avatar-image" src={profil.avatar_url} alt="" /> : initialesProfil}</span><div><strong>{nomAffiche}</strong><small>Mon profil</small></div></Link></div>
        </header>
        <div className="dashboard-content">
        <div className="dashboard-welcome" id="overview-hero">
          <div className="dashboard-welcome-copy">
            <span className="section-kicker">{role === 'learner' ? 'VOTRE ESPACE D’APPRENTISSAGE' : role === 'teacher' ? 'VOTRE ESPACE DE FORMATION' : 'PILOTAGE DE LA PLATEFORME'}</span>
            <h1>{role === 'learner' ? `Bonjour, ${prenomAffiche ?? 'et bienvenue'} !` : role === 'teacher' ? `Bonjour, ${prenomAffiche ?? 'formateur'} !` : 'Vue d’ensemble'}</h1>
            <p className="muted">{role === 'learner' ? 'Reprenez votre apprentissage là où vous l’avez laissé, à votre rythme.' : role === 'teacher' ? 'Retrouvez vos formations, vos apprenants et vos prochains directs.' : 'Suivez les comptes et les formations de la plateforme en un seul endroit.'}</p>
            <div className="dashboard-welcome-actions"><Link className="btn btn-sun" to="/cours">{role === 'learner' ? 'Explorer le catalogue' : 'Voir le catalogue public'} <span aria-hidden="true">→</span></Link>{role === 'teacher' && <button className="btn btn-ghost" type="button" onClick={() => { setErreurCours(''); setCoursEnEdition(null); setFormulaireCours({ title: '', category: '', description: '', imgUrl: '' }); setFormulaireCoursOuvert(true) }}>＋ Créer une formation</button>}</div>
          </div>
          <div className="dashboard-welcome-art" aria-hidden="true"><span>{role === 'learner' ? '✦' : role === 'teacher' ? '▤' : '◎'}</span><i /><i /><i /></div>
        </div>

        {recherche.trim().length > 0 && recherche.trim().length < 3 && <p className="dashboard-search-hint" role="status">Saisissez encore {3 - recherche.trim().length} caractère{3 - recherche.trim().length > 1 ? 's' : ''} pour lancer la recherche.</p>}

        {erreur && <p role="alert" className="chip coral" style={{ display: 'block', marginBottom: 20, padding: '10px 14px' }}>{erreur}</p>}
        {chargement && <p className="muted">Chargement de votre espace…</p>}

        {!chargement && !erreur && role !== 'admin' && !(profil?.email_verification_required && !profil.email_verified) && indicateurs.length > 0 && <div className="dashboard-metrics" aria-label="Indicateurs de votre espace">
          {indicateurs.map((indicateur) => <article className="dashboard-metric" key={indicateur.label}>
            <span className="dashboard-metric-icon" aria-hidden="true">{indicateur.icone}</span>
            <div><span>{indicateur.label}</span><strong>{indicateur.valeur}</strong></div>
          </article>)}
        </div>}

        {!chargement && !erreur && profil && profil.email_verification_required && !profil.email_verified && (
          <div className="card" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.3rem' }}>Vérifiez votre adresse e-mail</h2>
            <p className="muted" style={{ margin: '8px 0 16px' }}>
              Vérifiez le lien reçu par e-mail pour activer les inscriptions aux cours.
            </p>
            <button className="btn btn-sun" onClick={renvoyerEmail} disabled={envoiVerification}>
              {envoiVerification ? 'Envoi…' : 'Renvoyer le lien'}
            </button>
            {messageVerification && <p role="status" className="chip teal" style={{ display: 'block', marginTop: 14, padding: '10px 14px' }}>{messageVerification}</p>}
            {erreurVerification && <p role="alert" className="chip coral" style={{ display: 'block', marginTop: 14, padding: '10px 14px' }}>{erreurVerification}</p>}
          </div>
        )}

        {!chargement && !erreur && ['teacher', 'admin'].includes(role) && formulaireCoursOuvert && <form ref={formulaireCoursRef} className="card course-editor-form" onSubmit={ajouterCours}>
          <div className="course-editor-heading"><span className="section-kicker">ESPACE DE CRÉATION</span><h3>{coursEnEdition ? 'Modifier la formation' : 'Nouvelle formation'}</h3><p className="muted">Renseignez les informations de base. Le cours sera enregistré en brouillon.</p></div>
          <h4 className="course-editor-section-title"><span>01</span> Présentation de la formation</h4>
          <div className="grid g2">
            <div className="field"><label htmlFor="nouveau-cours-titre">Titre du cours</label><input id="nouveau-cours-titre" required minLength={2} maxLength={160} value={formulaireCours.title} onChange={(event) => setFormulaireCours({ ...formulaireCours, title: event.target.value })} placeholder="Ex. Initiation à la programmation" /></div>
            <div className="field"><label htmlFor="nouveau-cours-categorie">Catégorie</label><input id="nouveau-cours-categorie" maxLength={100} value={formulaireCours.category} onChange={(event) => setFormulaireCours({ ...formulaireCours, category: event.target.value })} placeholder="Ex. Développement web" /></div>
          </div>
          <div className="course-editor-section-title"><span>02</span> Contenu et visuel</div>
          <div className="field"><label htmlFor="nouveau-cours-description">Description</label><textarea id="nouveau-cours-description" maxLength={10000} rows={4} value={formulaireCours.description} onChange={(event) => setFormulaireCours({ ...formulaireCours, description: event.target.value })} placeholder="Présentez les objectifs et le contenu du cours." /></div>
          <div className="field"><label htmlFor="nouveau-cours-image">Image de couverture <span className="muted">(URL facultative)</span></label><input id="nouveau-cours-image" type="url" maxLength={255} value={formulaireCours.imgUrl} onChange={(event) => setFormulaireCours({ ...formulaireCours, imgUrl: event.target.value })} placeholder="https://…" /></div>
          {!coursEnEdition && <p className="sm muted" style={{ marginBottom: 16 }}>Le cours sera créé en brouillon. Vous pourrez le publier lorsqu’il sera prêt.</p>}
          <button className="btn btn-sun" type="submit" disabled={enregistrementCours}>{enregistrementCours ? 'Enregistrement…' : coursEnEdition ? 'Enregistrer les modifications' : 'Créer le cours'}</button>
          <button className="btn btn-ghost" type="button" style={{ marginLeft: 8 }} disabled={enregistrementCours} onClick={() => { setFormulaireCoursOuvert(false); setCoursEnEdition(null); setFormulaireCours({ title: '', category: '', description: '', imgUrl: '' }) }}>Annuler</button>
        </form>}

        {!chargement && !erreur && role === 'learner' && (
          <section className="dashboard-section" id="formations" style={{ padding: 0 }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: 20 }}>Mes cours</h2>
            {coursInscritsFiltres.length ? (
              <>
              <div className="grid g3">
                {paginationInscriptions.items.map((inscription, index) => {
                  const cours = adapterCours(inscription.course)
                  const progression = progressionMoyenne(inscription.progress)
                  return (
                    <article className="card" key={inscription.id}>
                      <div className={`cover ${cours.k}${cours.img_url ? ' has-image' : ''}`} style={{ height: 120, borderRadius: 16, marginBottom: 16 }}>{cours.img_url && <img className="course-image" src={cours.img_url} alt="" loading="lazy" decoding="async" onError={imageInvalide} />}<span className="cover-initial">{cours.lettre}</span></div>
                      <h3>{cours.titre}</h3>
                      <p className="sm muted" style={{ marginTop: 6 }}>Formateur : {cours.formateur}</p>
                      {index === 0 && coursRecents.has(cours.id) && <span className="recent-course-badge">Consulté récemment sur cet appareil</span>}
                      <LiveCours courseId={cours.id} />
                      <div className="prog sun" style={{ marginTop: 16 }}><i style={{ width: `${progression}%` }} /></div>
                      <p className="sm muted" style={{ marginTop: 6 }}>Progression : {progression}%</p>
                      <Link className="btn btn-sun btn-block" style={{ marginTop: 16 }} to={`/cours/${cours.id}`}>Continuer</Link>
                    </article>
                  )
                })}
              </div>
              <Pagination {...paginationInscriptions} onPageChange={paginationInscriptions.setPage} label="cours suivis" />
              </>
            ) : rechercheAppliquee ? <div className="card empty-state"><span aria-hidden="true">⌕</span><h3>Aucun cours ne correspond</h3><p className="muted">Essayez un autre titre, une catégorie ou un formateur.</p></div> : <div className="card empty-state"><span aria-hidden="true">✦</span><h3>Votre apprentissage commence ici</h3><p className="muted">Explorez le catalogue et inscrivez-vous à un cours pour le retrouver dans cet espace.</p><Link className="btn btn-sun" to="/cours">Découvrir les cours</Link></div>}
          </section>
        )}

        {!chargement && !erreur && role === 'teacher' && (
          <section className="dashboard-section" id="formations" style={{ padding: 0 }}>
            <div className="bar">
              <h2 style={{ fontSize: '1.5rem', marginBottom: 0 }}>Mes cours</h2>
              <button className="btn btn-sun" onClick={() => { setErreurCours(''); setCoursEnEdition(null); setFormulaireCours({ title: '', category: '', description: '', imgUrl: '' }); setFormulaireCoursOuvert((ouvert) => !ouvert) }}>
                {formulaireCoursOuvert ? 'Fermer le formulaire' : '+ Ajouter un cours'}
              </button>
            </div>
            {erreurCours && <p role="alert" className="chip coral" style={{ display: 'block', marginBottom: 16, padding: '10px 14px' }}>{erreurCours}</p>}
            {coursGeresFiltres.length ? (
              <>
              <div className="grid g3">
                {paginationCours.items.map((rawCourse) => {
                  const cours = adapterCours(rawCourse)
                  return (
                    <article className="card" key={cours.id}>
                      <div className={`cover ${cours.k}${cours.img_url ? ' has-image' : ''}`} style={{ height: 120, borderRadius: 16, marginBottom: 16 }}>{cours.img_url && <img className="course-image" src={cours.img_url} alt="" loading="lazy" decoding="async" onError={imageInvalide} />}<span className="cover-initial">{cours.lettre}</span></div>
                      <h3>{cours.titre}</h3>
                      <p className="sm muted" style={{ marginTop: 8 }}>{cours.categorie}</p>
                      <ApprenantsInscrits courseId={cours.id} />
                      <div id={cours.id === coursGeres[0]?.id ? 'directs' : undefined}><LiveCours courseId={cours.id} teacher /></div>
                      <EditeurContenuCours cours={rawCourse} />
                      <span className={`chip ${cours.published ? 'teal' : 'sky'}`} style={{ marginTop: 12 }}>
                        {cours.published ? 'Publié' : 'Brouillon'}
                      </span>
                      <div className="admin-course-actions" aria-label={`Actions pour ${cours.titre}`}>
                        <button className="btn btn-ghost btn-sm" type="button" onClick={() => editerCours(rawCourse)}>Modifier</button>
                        {!cours.published && <button className="btn btn-sun btn-sm" type="button" onClick={() => publierCoursEnregistre(cours.id)}>Publier le cours</button>}
                        <button className="btn btn-ghost btn-sm admin-delete-course" type="button" onClick={() => supprimerCours(cours.id)}>Supprimer</button>
                      </div>
                      {cours.published && <Link className="btn btn-ghost btn-block" style={{ marginTop: 16 }} to={`/cours/${cours.id}`}>Voir le cours</Link>}
                    </article>
                  )
                })}
              </div>
              <Pagination {...paginationCours} onPageChange={paginationCours.setPage} label="cours" />
              </>
            ) : rechercheAppliquee ? <div className="card empty-state"><span aria-hidden="true">⌕</span><h3>Aucune formation trouvée</h3><p className="muted">Modifiez votre recherche ou effacez-la pour retrouver toutes vos formations.</p></div> : <div className="card empty-state"><span aria-hidden="true">＋</span><h3>Créez votre première formation</h3><p className="muted">Structurez votre contenu, puis publiez-le quand il est prêt à accueillir des apprenants.</p><button className="btn btn-sun" onClick={() => setFormulaireCoursOuvert(true)}>Créer ma première formation</button></div>}
          </section>
        )}

        {!chargement && !erreur && role === 'admin' && (
          <>
            <div className="dashboard-metrics admin-overview-metrics" style={{ marginBottom: 28 }}>
              <article className="dashboard-metric"><span className="dashboard-metric-icon" aria-hidden="true">◎</span><div><span>Utilisateurs</span><strong>{nombreUtilisateurs ?? '—'}</strong></div></article>
              <article className="dashboard-metric"><span className="dashboard-metric-icon" aria-hidden="true">♙</span><div><span>Apprenants</span><strong>{totauxRoles?.apprenants ?? '—'}</strong></div></article>
              <article className="dashboard-metric"><span className="dashboard-metric-icon" aria-hidden="true">♧</span><div><span>Formateurs</span><strong>{totauxRoles?.formateurs ?? '—'}</strong></div></article>
              <article className="dashboard-metric"><span className="dashboard-metric-icon" aria-hidden="true">▣</span><div><span>Formations</span><strong>{coursGeres.length}</strong></div></article>
            </div>
            <div id="utilisateurs" className="dashboard-section"><AdminUtilisateurs currentUserId={profil?.id} onTotalChange={setNombreUtilisateurs} onRoleTotalsChange={setTotauxRoles} /></div>
            <div className="bar admin-courses-heading dashboard-section" id="formations">
              <div><h2 style={{ fontSize: '1.5rem' }}>Cours</h2><p className="muted sm">Modérez et gérez les cours de la plateforme.</p></div>
              <button className="btn btn-sun" onClick={() => { setErreurCours(''); setCoursEnEdition(null); setFormulaireCours({ title: '', category: '', description: '', imgUrl: '' }); setFormulaireCoursOuvert(true) }}>+ Ajouter un cours</button>
            </div>
            {erreurCours && <p role="alert" className="chip coral admin-notice">{erreurCours}</p>}
            {coursGeresFiltres.length ? (
              <>
              <div className="grid g3">
                {paginationCours.items.map((rawCourse) => {
                  const cours = adapterCours(rawCourse)
                  return (
                    <article className="card" key={cours.id}>
                      <div className={`cover ${cours.k}${cours.img_url ? ' has-image' : ''}`} style={{ height: 120, borderRadius: 16, marginBottom: 16 }}>{cours.img_url && <img className="course-image" src={cours.img_url} alt="" loading="lazy" decoding="async" onError={imageInvalide} />}<span className="cover-initial">{cours.lettre}</span></div>
                      <h3>{cours.titre}</h3>
                      <p className="sm muted" style={{ marginTop: 8 }}>{cours.categorie} · {rawCourse.teacher?.name || 'Formateur inconnu'}</p>
                      <span className={`chip ${cours.published ? 'teal' : 'sky'}`} style={{ marginTop: 12 }}>{cours.published ? 'Publié' : 'Brouillon'}</span>
                      <EditeurContenuCours cours={rawCourse} />
                      <div className="admin-course-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => editerCours(rawCourse)}>Modifier</button>
                        {!cours.published && <button className="btn btn-sun btn-sm" onClick={() => publierCoursEnregistre(cours.id)}>Publier</button>}
                        <button className="btn btn-ghost btn-sm admin-delete-course" onClick={() => supprimerCours(cours.id)}>Supprimer</button>
                      </div>
                    </article>
                  )
                })}
              </div>
              <Pagination {...paginationCours} onPageChange={paginationCours.setPage} label="cours" />
              </>
            ) : rechercheAppliquee ? <div className="card empty-state"><h3>Aucune formation trouvée</h3><p className="muted">Essayez une autre recherche.</p></div> : <p className="muted">Aucun cours enregistré.</p>}
          </>
        )}
        </div>
      </main>
    </div>
  )
}
