import { useEffect, useMemo, useState } from 'react'
import CarteCours from '../components/CarteCours.jsx'
import { listerTousLesCours } from '../api.js'
import { adapterCours } from '../data/cours.js'

export default function ListeCours() {
  const [recherche, setRecherche] = useState('')
  const [categorieChoisie, setCategorieChoisie] = useState('Tous')
  const [cours, setCours] = useState([])
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    listerTousLesCours()
      .then((resultat) => setCours(resultat.map(adapterCours)))
      .catch((error) => setErreur(error.message))
  }, [])

  const categories = useMemo(
    () => ['Tous', ...new Set(cours.map((course) => course.categorie))],
    [cours],
  )

  const liste = cours.filter(
    (c) =>
      (categorieChoisie === 'Tous' || c.categorie === categorieChoisie) &&
      `${c.titre} ${c.formateur}`.toLowerCase().includes(recherche.toLowerCase()),
  )

  return (
    <>
      <div className="pagehead">
        <div className="wrap">
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Tous les cours</h1>
          <p className="muted" style={{ marginTop: 8 }}>Trouvez votre prochain sujet à maîtriser et avancez à votre rythme.</p>
        </div>
      </div>
      <div className="wrap">
        <div className="filters">
          <input type="search" placeholder="Rechercher un cours ou un formateur" aria-label="Rechercher" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        </div>
        <div className="pills">
          {categories.map((c) => (
            <button key={c} className={c === categorieChoisie ? 'on' : ''} onClick={() => setCategorieChoisie(c)}>{c}</button>
          ))}
        </div>
        {!erreur && cours.length > 0 && <p className="catalogue-count muted sm" aria-live="polite">{liste.length} cours dans le catalogue</p>}
        {erreur ? (
          <p role="alert" className="chip coral" style={{ display: 'block', marginBottom: 40 }}>{erreur}</p>
        ) : cours.length === 0 ? (
          <p className="muted" style={{ paddingBottom: 60 }}>Chargement des cours…</p>
        ) : liste.length ? (
          <div className="grid g3" style={{ paddingBottom: 40 }}>{liste.map((c) => <CarteCours key={c.id} cours={c} />)}</div>
        ) : (
          <div className="card empty-state" style={{ marginBottom: 48 }}><span aria-hidden="true">⌕</span><h2>Aucun cours trouvé</h2><p className="muted">Essayez un autre titre, formateur ou catégorie.</p></div>
        )}
      </div>
    </>
  )
}
