import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { deconnecter, roleActuel, estConnecte } from '../api.js'
import { ACCUEIL_PAR_ROLE } from '../router/roles.js'

function Logo({ clair }) {
  return (
    <Link className="logo" to="/" style={clair ? { color: '#fff' } : undefined}>
      <i>☀ </i>Alygne
    </Link>
  )
}

export default function MiseEnPagePublique({ children }) {
  const [ouvert, setOuvert] = useState(false)
  const [connecte, setConnecte] = useState(estConnecte())

  useEffect(() => {
    if (!ouvert) return undefined
    const fermerAvecEchap = (event) => {
      if (event.key === 'Escape') setOuvert(false)
    }
    document.body.classList.add('menu-mobile-ouvert')
    window.addEventListener('keydown', fermerAvecEchap)
    return () => {
      document.body.classList.remove('menu-mobile-ouvert')
      window.removeEventListener('keydown', fermerAvecEchap)
    }
  }, [ouvert])

  function seDeconnecter() {
    void deconnecter().catch(() => {})
    setConnecte(false)
  }

  return (
    <>
      <header className="top">
        <div className="wrap">
          <Logo />
          <nav id="navigation-principale" className={`nav${ouvert ? ' open' : ''}`} onClick={() => setOuvert(false)}>
            <NavLink to="/" end>Accueil</NavLink>
            <NavLink to="/cours">Cours</NavLink>
            <div className="nav-actions">
              {connecte ? (
                <>
                  <Link className="btn btn-sun btn-sm" to={ACCUEIL_PAR_ROLE[roleActuel()] ?? '/'}>Mon espace</Link>
                  <Link className="btn btn-ghost btn-sm" to="/" onClick={seDeconnecter}>Se déconnecter</Link>
                </>
              ) : (
                <>
                  <Link className="btn btn-ghost btn-sm" to="/register">S'inscrire</Link>
                  <Link className="btn btn-sun btn-sm" to="/login">Se connecter</Link>
                </>
              )}
            </div>
          </nav>
          <div className="acts">
            {connecte ? (
              <>
                <Link className="btn btn-sun btn-sm" to={ACCUEIL_PAR_ROLE[roleActuel()] ?? '/'}>Mon espace</Link>
                <Link className="btn btn-ghost btn-sm" to="/" onClick={seDeconnecter}>Se déconnecter</Link>
              </>
            ) : (
              <>
                <Link className="btn btn-ghost btn-sm" to="/register">S'inscrire</Link>
                <Link className="btn btn-sun btn-sm" to="/login">Se connecter</Link>
              </>
            )}
            <button
              className="burger"
              type="button"
              aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={ouvert}
              aria-controls="navigation-principale"
              onClick={() => setOuvert(!ouvert)}
            >{ouvert ? '×' : '☰'}</button>
          </div>
        </div>
      </header>
      {ouvert && (
        <button
          className="mobile-menu-backdrop"
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setOuvert(false)}
        />
      )}
      {children}
      <footer className="f">
        <div className="wrap">
          <Logo clair />
          <p className="sm" style={{ marginTop: 12 }}>Des cours en vidéo et en direct, avec des formateurs d’ici et d’ailleurs.</p>
          <p className="sm center" style={{ marginTop: 28 }}>© 2026 Alygne. Tous droits réservés.</p>
        </div>
      </footer>
    </>
  )
}
