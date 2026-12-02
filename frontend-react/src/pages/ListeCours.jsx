import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CarteCours from '../components/CarteCours.jsx'
import { listerLivesProgrammes, listerTousLesCours } from '../api.js'
import { adapterCours } from '../data/cours.js'
import usePagination from '../hooks/usePagination.js'
import Pagination from '../components/Pagination.jsx'

export default function ListeCours() {
  const [recherche, setRecherche] = useState('')
  const [categorieChoisie, setCategorieChoisie] = useState('Tous')
  const [cours, setCours] = useState([])
  const [directsProgrammes, setDirectsProgrammes] = useState([])
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(true)
  const rechercheActive = recherche.trim().length >= 3

  useEffect(() => {
    listerTousLesCours()
      .then((resultat) => setCours(resultat.map(adapterCours)))
      .catch((error) => setErreur(error.message))
      .finally(() => setChargement(false))
    listerLivesProgrammes().then(setDirectsProgrammes).catch(() => {})
  }, [])

  const categories = useMemo(
    () => ['Tous', ...new Set(cours.map((course) => course.categorie))],
    [cours],
  )

  const liste = cours.filter(
    (c) =>
      (categorieChoisie === 'Tous' || c.categorie === categorieChoisie) &&
      (!rechercheActive || `${c.titre} ${c.formateur}`.toLowerCase().includes(recherche.trim().toLowerCase())),
  )
  const pagination = usePagination(liste, 9)
  const prochainsDirects = directsProgrammes
    .map((direct) => ({ direct, cours: cours.find((course) => course.id === direct.course_id) }))
    .filter((item) => item.cours)
    .slice(0, 3)

  function dateDirecte(value) {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
    }).format(new Date(value))
  }

  return (
    <>
      <div className="pagehead">
        <div className="wrap">
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Tous les cours</h1>
          <p className="muted" style={{ marginTop: 8 }}>Trouvez votre prochain sujet à maîtriser et avancez à votre rythme.</p>
        </div>
      </div>
      <div className="wrap">
        {prochainsDirects.length > 0 && <section className="upcoming-lives" aria-labelledby="upcoming-lives-title">
          <div className="upcoming-lives-heading"><div><span className="upcoming-eyebrow">À NE PAS MANQUER</span><h2 id="upcoming-lives-title">Prochains directs</h2></div><span className="upcoming-live-pulse" aria-hidden="true">●</span></div>
          <div className="upcoming-lives-grid">{prochainsDirects.map(({ direct, cours: course }) => <article className="upcoming-live-card" key={direct.id}>
            <span className="live-scheduled-badge">DIRECT PROGRAMMÉ</span>
            <h3>{course.titre}</h3>
            <p className="upcoming-live-date">📅 {dateDirecte(direct.scheduled_at)}</p>
            <p className="muted">Avec {course.formateur}</p>
            <Link className="btn btn-sun" to={`/cours/${course.id}`}>Voir le direct et le cours <span aria-hidden="true">→</span></Link>
          </article>)}</div>
        </section>}
        <div className="filters">
          <input type="search" placeholder="Rechercher un cours ou un formateur" aria-label="Rechercher" value={recherche} onChange={(e) => { setRecherche(e.target.value); pagination.setPage(1) }} />
        </div>
        {recherche.trim().length > 0 && recherche.trim().length < 3 && <p className="search-hint" role="status">Saisissez encore {3 - recherche.trim().length} caractère{3 - recherche.trim().length > 1 ? 's' : ''} pour lancer la recherche.</p>}
        <div className="pills">
          {categories.map((c) => (
            <button key={c} type="button" className={c === categorieChoisie ? 'on' : ''} aria-pressed={c === categorieChoisie} onClick={() => { setCategorieChoisie(c); pagination.setPage(1) }}>{c}</button>
          ))}
        </div>
        {!erreur && cours.length > 0 && <p className="catalogue-count muted sm" aria-live="polite">{liste.length} cours dans le catalogue</p>}
        {erreur ? (
          <div role="alert" className="catalogue-state" style={{ marginBottom: 40 }}><p>Le catalogue n’a pas pu être chargé.</p><p className="muted sm">{erreur}</p><button className="btn btn-ghost btn-sm" onClick={() => window.location.reload()}>Réessayer</button></div>
        ) : chargement ? (
          <div className="grid g3 catalogue-skeletons" aria-label="Chargement du catalogue"><div className="course-skeleton" /><div className="course-skeleton" /><div className="course-skeleton" /></div>
        ) : liste.length ? (
          <><div className="grid g3" style={{ paddingBottom: 12 }}>{pagination.items.map((c) => <CarteCours key={c.id} cours={c} />)}</div><Pagination {...pagination} onPageChange={pagination.setPage} label="cours" /></>
        ) : (
          <div className="card empty-state" style={{ marginBottom: 48 }}><span aria-hidden="true">⌕</span><h2>{cours.length ? 'Aucun cours trouvé' : 'Aucune formation publiée pour le moment'}</h2><p className="muted">{cours.length ? 'Essayez un autre titre, formateur ou catégorie.' : 'Les formations publiées apparaîtront ici.'}</p>{(recherche || categorieChoisie !== 'Tous') && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setRecherche(''); setCategorieChoisie('Tous'); pagination.setPage(1) }}>Effacer les filtres</button>}</div>
        )}
      </div>
    </>
  )
}
