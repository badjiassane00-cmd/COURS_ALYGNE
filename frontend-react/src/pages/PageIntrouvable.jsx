import { Link } from 'react-router-dom'

export default function PageIntrouvable() {
  return (
    <section>
      <div className="wrap center">
        <h1>Page introuvable</h1>
        <Link className="btn btn-sun" style={{ marginTop: 20 }} to="/">Retour à l’accueil</Link>
      </div>
    </section>
  )
}
