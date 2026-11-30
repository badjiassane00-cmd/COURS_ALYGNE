import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CarteCours from '../components/CarteCours.jsx'
import { listerTousLesCours } from '../api.js'
import { adapterCours } from '../data/cours.js'

const AVANTAGES = [
  { icone: '▣', titre: 'Apprenez à votre rythme', texte: 'Retrouvez vos cours et avancez leçon après leçon, depuis l’appareil de votre choix.' },
  { icone: '◉', titre: 'Échangez en direct', texte: 'Rejoignez les sessions live de vos formateurs et posez vos questions au bon moment.' },
  { icone: '↗', titre: 'Suivez vos progrès', texte: 'Reprenez facilement là où vous vous êtes arrêté et visualisez votre progression.' },
]

export default function Accueil() {
  const [cours, setCours] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const formateurs = [...new Map(cours.filter((course) => course.formateur && course.formateur !== 'Équipe NetSchool').map((course) => [course.formateur, { nom: course.formateur, cours: [] }])).values()]
  for (const course of cours) {
    const formateur = formateurs.find((item) => item.nom === course.formateur)
    if (formateur) formateur.cours.push(course)
  }

  useEffect(() => {
    let actif = true
    listerTousLesCours()
      .then((resultat) => { if (actif) setCours(resultat.map(adapterCours)) })
      .catch((error) => { if (actif) setErreur(error.message) })
      .finally(() => { if (actif) setChargement(false) })
    return () => { actif = false }
  }, [])

  return <>
    <section className="hero netschool-hero">
      <div className="wrap netschool-hero-grid">
        <div className="netschool-hero-copy">
          <span className="eyebrow-pill"><span aria-hidden="true">✦</span> Apprendre, enseigner, progresser</span>
          <h1>Le savoir <span>sans frontières.</span></h1>
          <p className="lead">Découvrez des formations conçues par des enseignants passionnés. Apprenez en vidéo, échangez en direct et avancez à votre rythme.</p>
          <div className="row netschool-hero-actions">
            <Link className="btn btn-sun" to="/cours">Explorer les formations <span aria-hidden="true">→</span></Link>
            <Link className="btn btn-ghost" to="/register">Créer un compte</Link>
          </div>
          <p className="netschool-trust-line"><span aria-hidden="true">✓</span> Un catalogue accessible, pensé pour apprendre partout.</p>
        </div>

        <div className="netschool-hero-art" aria-label="Aperçu d’une formation NetSchool">
          <div className="hero-orbit hero-orbit-one" /><div className="hero-orbit hero-orbit-two" />
          <div className="hero-learning-card">
            <div className="hero-window-bar"><span /><span /><span /><b>NETSCHOOL&nbsp; / &nbsp;APPRENDRE</b></div>
            <div className="hero-learning-content">
              <div className="hero-course-preview">
                <span className="hero-preview-icon" aria-hidden="true">N</span>
                <span className="hero-preview-tag">FORMATION EN LIGNE</span>
                <span className="hero-preview-play" aria-hidden="true">▶</span>
              </div>
              <div className="hero-preview-copy"><span className="hero-skeleton-line short" /><span className="hero-skeleton-line" /><span className="hero-skeleton-line medium" /></div>
              <div className="hero-learning-footer"><span className="hero-avatar">NS</span><span>Une nouvelle compétence, à votre rythme</span></div>
            </div>
          </div>
          <div className="hero-float-note hero-note-live"><span className="live-dot" /> Cours en direct</div>
          <div className="hero-float-note hero-note-learning"><span aria-hidden="true">↗</span> Votre prochain chapitre vous attend</div>
        </div>
      </div>
      <div className="netschool-hero-glow" aria-hidden="true" />
    </section>

    <section className="netschool-feature-section">
      <div className="wrap">
        <div className="section-heading">
          <div><span className="section-kicker">UNE AUTRE FAÇON D’APPRENDRE</span><h2>La formation s’adapte à vous.</h2></div>
          <p className="muted">Un espace simple pour découvrir, apprendre et partager ses connaissances.</p>
        </div>
        <div className="grid g3 netschool-benefits">
          {AVANTAGES.map((avantage, index) => <article className="benefit-card" key={avantage.titre}>
            <span className={`benefit-icon benefit-icon-${index + 1}`} aria-hidden="true">{avantage.icone}</span>
            <h3>{avantage.titre}</h3><p className="muted">{avantage.texte}</p>
          </article>)}
        </div>
      </div>
    </section>

    <section className="netschool-catalog-section">
      <div className="wrap">
        <div className="section-heading">
          <div><span className="section-kicker">APPRENEZ QUELQUE CHOSE DE NOUVEAU</span><h2>À découvrir sur NetSchool</h2></div>
          <Link className="btn btn-ghost" to="/cours">Tout le catalogue <span aria-hidden="true">→</span></Link>
        </div>
        {chargement && <div className="grid g3" aria-label="Chargement des formations"><div className="course-skeleton" /><div className="course-skeleton" /><div className="course-skeleton" /></div>}
        {erreur && <div className="catalogue-state" role="alert"><p>Le catalogue est momentanément indisponible.</p><p className="muted sm">{erreur}</p><Link className="btn btn-ghost btn-sm" to="/cours">Réessayer dans le catalogue</Link></div>}
        {!chargement && !erreur && cours.length === 0 && <div className="catalogue-state"><p>Les premières formations arrivent bientôt.</p><p className="muted">Revenez découvrir les nouveaux cours publiés.</p></div>}
        {!chargement && !erreur && cours.length > 0 && <div className="grid g3">{cours.slice(0, 3).map((course) => <CarteCours key={course.id} cours={course} />)}</div>}
      </div>
    </section>

    {formateurs.length > 0 && <section className="netschool-teachers-section">
      <div className="wrap">
        <div className="section-heading">
          <div><span className="section-kicker">CEUX QUI PARTAGENT LEUR SAVOIR</span><h2>Des formateurs, des expériences.</h2></div>
          <p className="muted">Découvrez les enseignants et les sujets qu’ils proposent sur NetSchool.</p>
        </div>
        <div className="grid g3 netschool-teachers-grid">
          {formateurs.slice(0, 3).map((formateur) => <article className="teacher-preview-card" key={formateur.nom}>
            <span className="teacher-preview-avatar" aria-hidden="true">{formateur.nom.trim().charAt(0).toUpperCase()}</span>
            <span className="section-kicker">FORMATEUR</span>
            <h3>{formateur.nom}</h3>
            <p className="muted">{formateur.cours.map((course) => course.categorie).filter((category, index, list) => list.indexOf(category) === index).join(' · ')}</p>
            <div className="teacher-preview-courses">{formateur.cours.slice(0, 2).map((course) => <Link key={course.id} to={`/cours/${course.id}`}>{course.titre}<span aria-hidden="true">→</span></Link>)}</div>
          </article>)}
        </div>
      </div>
    </section>}

    <section className="netschool-how-section">
      <div className="wrap netschool-how-card">
        <div><span className="section-kicker">VOTRE PARCOURS COMMENCE ICI</span><h2>Apprendre devient plus simple.</h2><p>Explorez le catalogue, choisissez une formation et retrouvez vos leçons dans votre espace personnel.</p></div>
        <div className="netschool-how-steps">
          <div><span>01</span><p><b>Explorez</b><small>Parcourez les cours et leurs programmes.</small></p></div>
          <div><span>02</span><p><b>Inscrivez-vous</b><small>Rejoignez les formations qui vous intéressent.</small></p></div>
          <div><span>03</span><p><b>Progressez</b><small>Suivez les leçons et reprenez à votre rythme.</small></p></div>
        </div>
        <Link className="btn btn-sun" to="/cours">Trouver ma formation <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  </>
}
