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
  const formationVedette = cours[0]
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
    <section className="hero netschool-hero home-editorial-hero">
      <div className="wrap netschool-hero-grid">
        <div className="netschool-hero-copy">
          <span className="eyebrow-pill"><span aria-hidden="true">✳</span> LA PLATEFORME POUR APPRENDRE ET TRANSMETTRE</span>
          <h1>Le savoir<br /><span>sans frontières.</span></h1>
          <p className="lead">Des cours créés par des formateurs, des leçons à votre rythme et des rencontres en direct pour apprendre ensemble.</p>
          <div className="row netschool-hero-actions">
            <Link className="btn btn-sun" to="/cours">Trouver mon prochain cours <span aria-hidden="true">↗</span></Link>
            <Link className="btn btn-ghost" to="/register">Partager mon savoir</Link>
          </div>
          <p className="netschool-trust-line"><span aria-hidden="true">✳</span> NETSCHOOL — LE SAVOIR SANS FRONTIÈRES</p>
        </div>

        <div className="home-featured-visual" aria-label="Formation à découvrir">
          <span className="home-featured-index">NETSCHOOL&nbsp; / &nbsp;01</span>
          {formationVedette ? <Link className="home-featured-card" to={`/cours/${formationVedette.id}`} aria-label={`Découvrir ${formationVedette.titre}`}>
            <div className={`home-featured-cover cover ${formationVedette.k}${formationVedette.img_url ? ' has-image' : ''}`}>
              {formationVedette.img_url && <img className="course-image" src={formationVedette.img_url} alt="" fetchPriority="high" decoding="async" onError={(event) => { event.currentTarget.parentElement.classList.remove('has-image'); event.currentTarget.remove() }} />}
              <span className="home-featured-letter" aria-hidden="true">{formationVedette.lettre}</span>
              <span className="home-featured-category">{formationVedette.categorie || 'FORMATION'}</span>
              <span className="home-featured-arrow" aria-hidden="true">↗</span>
            </div>
            <div className="home-featured-caption"><span className="section-kicker">À LA UNE · {formationVedette.formateur}</span><h2>{formationVedette.titre}</h2><span className="home-featured-link">Découvrir le cours <b aria-hidden="true">↗</b></span></div>
          </Link> : <div className="home-featured-card home-featured-empty">
            <div className="home-featured-cover home-featured-placeholder"><span aria-hidden="true">N</span><i /><i /><i /></div>
            <div className="home-featured-caption"><span className="section-kicker">LE CATALOGUE NETSCHOOL</span><h2>{chargement ? 'Les prochaines formations arrivent.' : 'Votre prochaine idée commence ici.'}</h2><span className="home-featured-link">{chargement ? 'Chargement du catalogue…' : 'Explorer les cours'} <b aria-hidden="true">↗</b></span></div>
          </div>}
          <span className="home-featured-side-note">APPRENDRE · PRATIQUER · PROGRESSER</span>
        </div>
      </div>
      <div className="netschool-hero-glow" aria-hidden="true" />
    </section>

    <section className="netschool-feature-section">
      <div className="wrap">
        <div className="section-heading">
          <div><span className="section-kicker">01 — UNE AUTRE FAÇON D’APPRENDRE</span><h2>La formation s’adapte à vous.</h2></div>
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
          <div><span className="section-kicker">02 — FORMATIONS SÉLECTIONNÉES</span><h2>À découvrir sur NetSchool</h2></div>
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
          <div><span className="section-kicker">03 — LES VOIX DE NETSCHOOL</span><h2>Des formateurs, des expériences.</h2></div>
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
        <div><span className="section-kicker">04 — VOTRE PARCOURS</span><h2>Apprendre devient plus simple.</h2><p>Explorez le catalogue, choisissez une formation et retrouvez vos leçons dans votre espace personnel.</p></div>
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
