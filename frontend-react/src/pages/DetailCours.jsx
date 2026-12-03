import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { estConnecte, inscrireAuCours, listerTousLesCours, mettreAJourProgressionLecon, obtenirCours, obtenirMesInscriptions, roleActuel } from '../api.js'
import { adapterCours, memoriserCoursConsulte } from '../data/cours.js'
import CarteCours from '../components/CarteCours.jsx'
import LiveCours from '../components/LiveCours.jsx'

function sourceVideo(contenu) {
  const texte = contenu?.trim()
  if (!texte) return null
  try {
    const url = new URL(texte)
    if (url.protocol !== 'https:') return null
    if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) return { type: 'file', url: url.href }
    const youtubeId = url.hostname === 'youtu.be'
      ? url.pathname.slice(1)
      : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)
        ? url.searchParams.get('v') || url.pathname.match(/\/embed\/([^/]+)/)?.[1]
        : null
    if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) {
      return { type: 'embed', url: `https://www.youtube-nocookie.com/embed/${youtubeId}` }
    }
    const vimeoId = url.hostname === 'vimeo.com' || url.hostname === 'www.vimeo.com'
      ? url.pathname.match(/\/(\d+)/)?.[1]
      : null
    if (vimeoId) return { type: 'embed', url: `https://player.vimeo.com/video/${vimeoId}` }
  } catch { /* Le texte pédagogique n’est pas une URL vidéo. */ }
  return null
}

export default function DetailCours() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [cours, setCours] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(true)
  const [inscriptionEnCours, setInscriptionEnCours] = useState(false)
  const [inscrit, setInscrit] = useState(false)
  const [inscription, setInscription] = useState(null)
  const [idsCoursInscrits, setIdsCoursInscrits] = useState([])
  const [autresCours, setAutresCours] = useState([])
  const [chargementAutresCours, setChargementAutresCours] = useState(false)
  const [leconChoisie, setLeconChoisie] = useState('')
  const [progressionEnCours, setProgressionEnCours] = useState(false)
  const afficherInscription = !['teacher', 'admin'].includes(roleActuel())

  useEffect(() => {
    setChargement(true)
    setErreur('')
    setCours(null)
    setInscrit(false)
    setInscription(null)
    setLeconChoisie('')
    let actif = true
    async function charger() {
      try {
        const resultat = adapterCours(await obtenirCours(id))
        if (!actif) return
        setCours(resultat)
        memoriserCoursConsulte(id)
        if (roleActuel() === 'learner' && estConnecte()) {
          try {
            const inscriptions = await obtenirMesInscriptions()
            const existante = inscriptions.find((item) => item.course_id === id)
            if (actif) setIdsCoursInscrits(inscriptions.map((item) => String(item.course_id)))
            if (actif && existante) {
              setInscription(existante)
              setInscrit(true)
            }
          } catch { /* Le cours reste consultable même si le chargement de l'inscription échoue. */ }
        }
      } catch (error) {
        if (actif) setErreur(error.message)
      } finally {
        if (actif) setChargement(false)
      }
    }
    charger()
    return () => { actif = false }
  }, [id])

  useEffect(() => {
    if (!inscrit || !afficherInscription) return undefined
    let actif = true
    setChargementAutresCours(true)
    listerTousLesCours()
      .then((resultat) => {
        if (!actif) return
        const inscrits = new Set([...idsCoursInscrits, String(id)])
        setAutresCours(resultat
          .map(adapterCours)
          .filter((autreCours) => !inscrits.has(String(autreCours.id)))
          .slice(0, 3))
      })
      .catch(() => { if (actif) setAutresCours([]) })
      .finally(() => { if (actif) setChargementAutresCours(false) })
    return () => { actif = false }
  }, [inscrit, id, afficherInscription, idsCoursInscrits])

  async function sInscrire() {
    if (!estConnecte()) {
      navigate(`/login?next=${encodeURIComponent(`/cours/${id}`)}`)
      return
    }

    setErreur('')
    setInscriptionEnCours(true)
    try {
      const resultat = await inscrireAuCours(id)
      setInscription(resultat)
      setIdsCoursInscrits((current) => current.includes(String(id)) ? current : [...current, String(id)])
      setInscrit(true)
    } catch (error) {
      setErreur(error.message)
    } finally {
      setInscriptionEnCours(false)
    }
  }

  if (chargement) {
    return <section className="wrap detail-loading" aria-live="polite"><span className="section-kicker">NETSCHOOL</span><p className="muted">Chargement du cours…</p></section>
  }

  if (erreur && !cours) {
    return (
      <section>
        <div className="wrap center detail-error-state">
          <span className="detail-state-icon" aria-hidden="true">!</span>
          <h1>Cours introuvable</h1>
          <p role="alert" className="muted" style={{ marginTop: 12 }}>{erreur}</p>
          <Link className="btn btn-sun" style={{ marginTop: 20 }} to="/cours">Retour au catalogue</Link>
        </div>
      </section>
    )
  }

  function imageInvalide(event) {
    event.currentTarget.parentElement.classList.remove('has-image')
    event.currentTarget.remove()
  }

  const lecons = cours.modules.flatMap((module) => (module.lessons ?? []).map((lecon) => ({ ...lecon, moduleTitle: module.title })))
  const activeLesson = lecons.find((lecon) => lecon.id === leconChoisie) ?? lecons[0]
  const lessonProgress = inscription?.progress?.find((item) => item.lesson_id === activeLesson?.id)?.progress_percent ?? 0
  const mediaLecon = sourceVideo(activeLesson?.content)

  async function enregistrerProgression(value) {
    if (!inscription?.id || !activeLesson?.id) return
    setErreur('')
    setProgressionEnCours(true)
    try {
      const result = await mettreAJourProgressionLecon(inscription.id, activeLesson.id, value)
      setInscription((current) => ({
        ...current,
        progress: [...(current.progress ?? []).filter((item) => item.lesson_id !== activeLesson.id), result],
      }))
    } catch (error) {
      setErreur(error.message)
    } finally {
      setProgressionEnCours(false)
    }
  }

  return (
    <>
      <div className="pagehead course-detail-hero">
        <div className="wrap">
          <Link className="course-back-link" to="/cours">← Tous les cours</Link>
          <span className="chip teal">{cours.categorie}</span>
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)', marginTop: 12 }}>{cours.titre}</h1>
          <p className="muted" style={{ margin: '10px 0 16px', maxWidth: '60ch' }}>{cours.description}</p>
          <div className="who"><span className="av">{cours.formateur[0]}</span>{cours.formateur} · {cours.modules.length} modules</div>
        </div>
      </div>
      <section className="course-detail-section" style={{ paddingTop: 40 }}>
        <div className="wrap detail" style={!afficherInscription ? { gridTemplateColumns: '1fr' } : undefined}>
          <div className="acc course-detail-content">
            <LiveCours courseId={cours.id} />
            <div className="course-program-heading"><span className="section-kicker">VOTRE PARCOURS</span><h2 style={{ fontSize: '1.5rem', marginBottom: 0 }}>Programme</h2><p className="muted">Explorez le contenu de cette formation.</p></div>
            {inscription && lecons.length > 0 && <div className="lesson-reader card">
              <div className="lesson-reader-heading"><div><span className="section-kicker">REPRENDRE LA FORMATION</span><h3>{activeLesson?.title}</h3><p className="muted sm">{activeLesson?.moduleTitle}</p></div><span className="lesson-progress-badge">{lessonProgress}%</span></div>
              <div className="lesson-reader-progress" role="progressbar" aria-label="Progression du chapitre" aria-valuemin="0" aria-valuemax="100" aria-valuenow={lessonProgress}><span style={{ width: `${lessonProgress}%` }} /></div>
              {mediaLecon?.type === 'file' ? <video className="lesson-video" src={mediaLecon.url} controls playsInline preload="metadata">Votre navigateur ne peut pas lire cette vidéo.</video>
                : mediaLecon?.type === 'embed' ? <div className="lesson-video-frame"><iframe src={mediaLecon.url} title={`Vidéo : ${activeLesson.title}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
                  : activeLesson?.content ? <p className="lesson-reader-text">{activeLesson.content}</p> : <p className="muted">Le contenu de ce chapitre sera bientôt disponible.</p>}
              <button className="btn btn-sun" type="button" disabled={progressionEnCours || lessonProgress === 100} onClick={() => enregistrerProgression(100)}>{progressionEnCours ? 'Enregistrement…' : lessonProgress === 100 ? 'Chapitre terminé' : 'Marquer ce chapitre comme terminé'}</button>
            </div>}
            {cours.modules.length ? cours.modules.map((module, index) => (
              <details key={module.id} open={index === 0}>
                <summary>{module.title}</summary>
                <ul>
                  {(module.lessons ?? []).map((lecon) => (
                    <li key={lecon.id}>
                      {inscription ? <button type="button" className={`lesson-select${activeLesson?.id === lecon.id ? ' is-active' : ''}`} onClick={() => setLeconChoisie(lecon.id)}>{lecon.title}<span>{inscription.progress?.find((item) => item.lesson_id === lecon.id)?.progress_percent === 100 ? 'Terminée' : 'Ouvrir'}</span></button> : lecon.title}
                    </li>
                  ))}
                </ul>
              </details>
            )) : <p className="muted">Le programme sera bientôt disponible.</p>}
          </div>
          {afficherInscription && <aside className="card buy course-enrollment-card">
            <div className={`cover ${cours.k}${cours.img_url ? ' has-image' : ''}`} style={{ height: 150, borderRadius: 16, marginBottom: 16 }}>
              {cours.img_url && <img className="course-image" src={cours.img_url} alt="" onError={imageInvalide} />}
              <span className="cover-initial">{cours.lettre}</span>
            </div>
            <div className="course-enrollment-label">Accès gratuit</div>
            <p className="sm muted">Inscrivez-vous pour retrouver ce cours dans votre espace apprenant.</p>
            {!inscrit && <button className="btn btn-sun btn-block" style={{ marginTop: 16 }} onClick={sInscrire} disabled={inscriptionEnCours}>
              {inscriptionEnCours ? 'Inscription…' : 'S’inscrire à ce cours'}
            </button>}
            {erreur && <p role="alert" className="chip coral" style={{ display: 'block', marginTop: 12, padding: '10px 14px' }}>{erreur}</p>}
            {inscrit && <div className="course-enrollment-success" role="status">
              <strong>Inscription réussie !</strong>
              <Link className="btn btn-sun btn-block" to="/cours">Découvrir d’autres cours</Link>
              <Link className="btn btn-ghost btn-block" to="/apprenant">Voir mon espace apprenant</Link>
            </div>}
            {!estConnecte() && <p className="sm muted center" style={{ marginTop: 12 }}>Connectez-vous pour vous inscrire.</p>}
          </aside>}
        </div>
      </section>
      {afficherInscription && inscrit && <section className="course-recommendations" aria-labelledby="course-recommendations-title">
        <div className="wrap">
          <div className="course-recommendations-heading">
            <div><span className="section-kicker">POUR CONTINUER</span><h2 id="course-recommendations-title">Découvrez d’autres cours</h2><p className="muted">Continuez votre parcours avec une autre formation.</p></div>
            <Link className="btn btn-ghost" to="/cours">Voir tout le catalogue <span aria-hidden="true">→</span></Link>
          </div>
          {chargementAutresCours
            ? <div className="grid g3 catalogue-skeletons" aria-label="Chargement des autres cours"><div className="course-skeleton" /><div className="course-skeleton" /><div className="course-skeleton" /></div>
            : autresCours.length > 0
              ? <div className="grid g3 course-recommendations-grid">{autresCours.map((autreCours) => <CarteCours key={autreCours.id} cours={autreCours} />)}</div>
              : <p className="muted">Il n’y a pas encore d’autre cours à afficher.</p>}
        </div>
      </section>}
    </>
  )
}
