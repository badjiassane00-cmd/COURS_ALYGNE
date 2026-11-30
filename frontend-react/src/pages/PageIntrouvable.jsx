import { Link } from 'react-router-dom'

export default function PageIntrouvable() {
  return (
    <section className="not-found-section">
      <div className="wrap center not-found-card">
        <span className="not-found-code" aria-hidden="true">404</span>
        <span className="section-kicker">NETSCHOOL</span>
        <h1>Cette page est introuvable</h1>
        <p className="muted">Le lien a peut-être changé ou la page n’existe plus.</p>
        <div className="row not-found-actions"><Link className="btn btn-sun" to="/">Retour à l’accueil</Link><Link className="btn btn-ghost" to="/cours">Explorer les cours</Link></div>
      </div>
    </section>
  )
}
