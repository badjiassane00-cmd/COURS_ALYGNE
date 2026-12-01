import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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
} from '../api.js'
import { adapterCours, lireCoursRecemmentConsultes } from '../data/cours.js'
import LiveCours from '../components/LiveCours.jsx'
import ApprenantsInscrits from '../components/ApprenantsInscrits.jsx'
import AdminUtilisateurs from '../components/AdminUtilisateurs.jsx'
import EditeurContenuCours from '../components/EditeurContenuCours.jsx'

function progressionMoyenne(progres = []) {
  const valeurs = progres.map((lecon) => Number(lecon.progress_percent)).filter(Number.isFinite)
  if (valeurs.length === 0) return 0
  return Math.round(valeurs.reduce((total, valeur) => total + valeur, 0) / valeurs.length)
}

function imageInvalide(event) {
  event.currentTarget.parentElement.classList.remove('has-image')
  event.currentTarget.remove()
}

export default function TableauDeBord({ titre }) {
  const role = roleActuel()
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
  const [formulaireCoursOuvert, setFormulaireCoursOuvert] = useState(false)
  const [coursEnEdition, setCoursEnEdition] = useState(null)
  const [enregistrementCours, setEnregistrementCours] = useState(false)
  const [erreurCours, setErreurCours] = useState('')
  const [formulaireCours, setFormulaireCours] = useState({ title: '', category: '', description: '', imgUrl: '' })
  const coursPublies = coursGeres.filter((cours) => cours.published).length
  const coursBrouillons = coursGeres.length - coursPublies
  const progressionApprenant = inscriptions.length
    ? Math.round(inscriptions.reduce((total, inscription) => total + progressionMoyenne(inscription.progress), 0) / inscriptions.length)
    : 0
  const leconsTerminees = inscriptions.reduce((total, inscription) => total + (inscription.progress ?? []).filter((lecon) => Number(lecon.progress_percent) >= 100).length, 0)
  const coursRecents = new Map(lireCoursRecemmentConsultes().map((item, index) => [item.id, index]))
  const inscriptionsTriees = [...inscriptions].sort((a, b) => (coursRecents.get(a.course_id) ?? Infinity) - (coursRecents.get(b.course_id) ?? Infinity))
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
          setInscriptions(await obtenirMesInscriptions())
        } else if (role === 'teacher') {
          setCoursGeres(await obtenirMesCoursGeres())
        } else if (role === 'admin') {
          setCoursGeres(await obtenirMesCoursGeres())
        }
      } catch (error) {
        setErreur(error.message)
      } finally {
        setChargement(false)
      }
    }

    chargerEspace()
  }, [role])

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
        const cours = await modifierCoursApi(coursEnEdition, donneesCours)
        setCoursGeres((coursActuels) => coursActuels.map((item) => item.id === cours.id ? cours : item))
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
    <section className="dashboard-page">
      <div className="wrap">
        <div className="bar dashboard-welcome">
          <div className="dashboard-welcome-copy">
            <span className="chip teal">NETSCHOOL · ESPACE PERSONNEL</span>
            <h1 style={{ fontSize: '2rem', marginTop: 10 }}>{titre}</h1>
            {profil && <p className="muted">Bonjour {profil.name}, voici votre activité et vos formations.</p>}
          </div>
          <Link className="btn btn-ghost" to="/cours">Voir le catalogue</Link>
        </div>

        {erreur && <p role="alert" className="chip coral" style={{ display: 'block', marginBottom: 20, padding: '10px 14px' }}>{erreur}</p>}
        {chargement && <p className="muted">Chargement de votre espace…</p>}

        {!chargement && !erreur && !(profil?.email_verification_required && !profil.email_verified) && indicateurs.length > 0 && <div className="dashboard-metrics" aria-label="Indicateurs de votre espace">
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

        {!chargement && !erreur && ['teacher', 'admin'].includes(role) && formulaireCoursOuvert && <form className="card course-editor-form" onSubmit={ajouterCours}>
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
          <section style={{ padding: 0 }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: 20 }}>Mes cours</h2>
            {inscriptions.length ? (
              <div className="grid g3">
                {inscriptionsTriees.map((inscription, index) => {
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
            ) : <div className="card empty-state"><span aria-hidden="true">✦</span><h3>Votre apprentissage commence ici</h3><p className="muted">Explorez le catalogue et inscrivez-vous à un cours pour le retrouver dans cet espace.</p><Link className="btn btn-sun" to="/cours">Découvrir les cours</Link></div>}
          </section>
        )}

        {!chargement && !erreur && role === 'teacher' && (
          <section style={{ padding: 0 }}>
            <div className="bar">
              <h2 style={{ fontSize: '1.5rem', marginBottom: 0 }}>Mes cours</h2>
              <button className="btn btn-sun" onClick={() => { setErreurCours(''); setCoursEnEdition(null); setFormulaireCours({ title: '', category: '', description: '', imgUrl: '' }); setFormulaireCoursOuvert((ouvert) => !ouvert) }}>
                {formulaireCoursOuvert ? 'Fermer le formulaire' : '+ Ajouter un cours'}
              </button>
            </div>
            {erreurCours && <p role="alert" className="chip coral" style={{ display: 'block', marginBottom: 16, padding: '10px 14px' }}>{erreurCours}</p>}
            {coursGeres.length ? (
              <div className="grid g3">
                {coursGeres.map((rawCourse) => {
                  const cours = adapterCours(rawCourse)
                  return (
                    <article className="card" key={cours.id}>
                      <div className={`cover ${cours.k}${cours.img_url ? ' has-image' : ''}`} style={{ height: 120, borderRadius: 16, marginBottom: 16 }}>{cours.img_url && <img className="course-image" src={cours.img_url} alt="" loading="lazy" decoding="async" onError={imageInvalide} />}<span className="cover-initial">{cours.lettre}</span></div>
                      <h3>{cours.titre}</h3>
                      <p className="sm muted" style={{ marginTop: 8 }}>{cours.categorie}</p>
                      <ApprenantsInscrits courseId={cours.id} />
                      <LiveCours courseId={cours.id} teacher />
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
            ) : <div className="card empty-state"><span aria-hidden="true">＋</span><h3>Créez votre premier cours</h3><p className="muted">Structurez votre contenu, puis publiez-le quand il est prêt à accueillir des apprenants.</p><button className="btn btn-sun" onClick={() => setFormulaireCoursOuvert(true)}>Créer mon premier cours</button></div>}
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
            <AdminUtilisateurs currentUserId={profil?.id} onTotalChange={setNombreUtilisateurs} onRoleTotalsChange={setTotauxRoles} />
            <div className="bar admin-courses-heading">
              <div><h2 style={{ fontSize: '1.5rem' }}>Cours</h2><p className="muted sm">Modérez et gérez les cours de la plateforme.</p></div>
              <button className="btn btn-sun" onClick={() => { setErreurCours(''); setCoursEnEdition(null); setFormulaireCours({ title: '', category: '', description: '', imgUrl: '' }); setFormulaireCoursOuvert(true) }}>+ Ajouter un cours</button>
            </div>
            {erreurCours && <p role="alert" className="chip coral admin-notice">{erreurCours}</p>}
            {coursGeres.length ? (
              <div className="grid g3">
                {coursGeres.map((rawCourse) => {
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
            ) : <p className="muted">Aucun cours enregistré.</p>}
          </>
        )}
      </div>
    </section>
  )
}
