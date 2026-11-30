import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CarteCours from '../components/CarteCours.jsx'
import { listerTousLesCours } from '../api.js'
import { adapterCours } from '../data/cours.js'

export default function Accueil() {
  const [cours, setCours] = useState([])
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    listerTousLesCours()
      .then((resultat) => setCours(resultat.map(adapterCours)))
      .catch((error) => setErreur(error.message))
  }, [])

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <span className="chip teal">Cours en vidéo et en direct</span>
            <h1 style={{ marginTop: 16 }}>Apprenez avec les meilleurs formateurs, où que vous soyez.</h1>
            <p className="lead">Suivez des cours en visio, regardez les replays à votre rythme et voyez votre progression chapitre après chapitre.</p>
            <div className="row">
              <Link className="btn btn-sun" to="/cours">Voir les cours</Link>
              <Link className="btn btn-ghost" to="/login">Se connecter</Link>
            </div>
            <p className="muted sm" style={{ marginTop: 32 }}>Parcourez le catalogue et inscrivez-vous gratuitement aux cours qui vous intéressent.</p>
          </div>
          <div className="stage" aria-hidden="true">
            <div className="blob a" /><div className="blob b" /><div className="blob c" />
            <div className="live">
              <div className="scr"><span>● En direct</span><div className="play">▶</div></div>
              <div className="faces"><div><span className="av">A</span><span className="av">M</span><span className="av">F</span></div><b className="sm">Laravel – Chapitre 4</b></div>
            </div>
            <div className="float f1">🔥 Progression 72 %</div>
            <div className="float f2">🎓 Certificat obtenu</div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="row between" style={{ marginBottom: 32, flexWrap: 'wrap' }}>
            <h2>Cours populaires</h2>
            <Link className="btn btn-ghost btn-sm" to="/cours">Tout voir</Link>
          </div>
          {erreur && <p role="alert" className="chip coral" style={{ display: 'block', marginBottom: 20 }}>{erreur}</p>}
          {!erreur && cours.length === 0 && <p className="muted">Chargement des cours…</p>}
          <div className="grid g3">{cours.slice(0, 3).map((c) => <CarteCours key={c.id} cours={c} />)}</div>
        </div>
      </section>

      <section className="tint-sun">
        <div className="wrap">
          <h2 className="center" style={{ marginBottom: 48 }}>Comment ça marche</h2>
          <div className="grid g3 steps">
            <div className="card"><h3>Explorez</h3><p className="muted">Parcourez le catalogue sans compte et ouvrez la fiche d’un cours.</p></div>
            <div className="card"><h3>Inscrivez-vous</h3><p className="muted">Connectez-vous puis rejoignez gratuitement les cours qui vous intéressent.</p></div>
            <div className="card"><h3>Apprenez et progressez</h3><p className="muted">Suivez les leçons, rejoignez les lives et terminez les chapitres.</p></div>
          </div>
        </div>
      </section>
    </>
  )
}
