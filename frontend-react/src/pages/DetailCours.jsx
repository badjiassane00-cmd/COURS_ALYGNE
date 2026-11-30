import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { estConnecte, inscrireAuCours, obtenirCours, roleActuel } from '../api.js'
import { adapterCours } from '../data/cours.js'
import LiveCours from '../components/LiveCours.jsx'

export default function DetailCours() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [cours, setCours] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(true)
  const [inscriptionEnCours, setInscriptionEnCours] = useState(false)
  const [inscrit, setInscrit] = useState(false)
  const afficherInscription = !['teacher', 'admin'].includes(roleActuel())

  useEffect(() => {
    setChargement(true)
    setErreur('')
    setCours(null)
    setInscrit(false)
    obtenirCours(id)
      .then((resultat) => setCours(adapterCours(resultat)))
      .catch((error) => setErreur(error.message))
      .finally(() => setChargement(false))
  }, [id])

  async function sInscrire() {
    if (!estConnecte()) {
      navigate(`/login?next=${encodeURIComponent(`/cours/${id}`)}`)
      return
    }

    setErreur('')
    setInscriptionEnCours(true)
    try {
      await inscrireAuCours(id)
      setInscrit(true)
    } catch (error) {
      setErreur(error.message)
    } finally {
      setInscriptionEnCours(false)
    }
  }

  if (chargement) {
    return <section className="wrap"><p className="muted">Chargement du cours…</p></section>
  }

  if (erreur && !cours) {
    return (
      <section>
        <div className="wrap center">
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

  return (
    <>
      <div className="pagehead">
        <div className="wrap">
          <span className="chip teal">{cours.categorie}</span>
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)', marginTop: 12 }}>{cours.titre}</h1>
          <p className="muted" style={{ margin: '10px 0 16px', maxWidth: '60ch' }}>{cours.description}</p>
          <div className="who"><span className="av">{cours.formateur[0]}</span>{cours.formateur} · {cours.modules.length} modules</div>
        </div>
      </div>
      <section style={{ paddingTop: 40 }}>
        <div className="wrap detail" style={!afficherInscription ? { gridTemplateColumns: '1fr' } : undefined}>
          <div className="acc">
            <LiveCours courseId={cours.id} />
            <h2 style={{ fontSize: '1.5rem', marginBottom: 16 }}>Programme</h2>
            {cours.modules.length ? cours.modules.map((module, index) => (
              <details key={module.id} open={index === 0}>
                <summary>{module.title}</summary>
                <ul>
                  {(module.lessons ?? []).map((lecon) => (
                    <li key={lecon.id}>{lecon.title}</li>
                  ))}
                </ul>
              </details>
            )) : <p className="muted">Le programme sera bientôt disponible.</p>}
          </div>
          {afficherInscription && <aside className="card buy">
            <div className={`cover ${cours.k}${cours.img_url ? ' has-image' : ''}`} style={{ height: 150, borderRadius: 16, marginBottom: 16 }}>
              {cours.img_url && <img className="course-image" src={cours.img_url} alt="" onError={imageInvalide} />}
              <span className="cover-initial">{cours.lettre}</span>
            </div>
            <div className="price" style={{ fontSize: '1.5rem' }}>Accès gratuit</div>
            <button className="btn btn-sun btn-block" style={{ marginTop: 16 }} onClick={sInscrire} disabled={inscriptionEnCours || inscrit}>
              {inscrit ? 'Inscription réussie' : inscriptionEnCours ? 'Inscription…' : 'S’inscrire à ce cours'}
            </button>
            {erreur && <p role="alert" className="chip coral" style={{ display: 'block', marginTop: 12, padding: '10px 14px' }}>{erreur}</p>}
            {inscrit && <Link className="btn btn-ghost btn-block" style={{ marginTop: 12 }} to="/apprenant">Voir mon espace apprenant</Link>}
            {!estConnecte() && <p className="sm muted center" style={{ marginTop: 12 }}>Connectez-vous pour vous inscrire.</p>}
          </aside>}
        </div>
      </section>
    </>
  )
}
