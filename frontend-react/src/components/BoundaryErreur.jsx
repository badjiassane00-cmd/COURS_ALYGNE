import { Component } from 'react'

export default class BoundaryErreur extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Erreur de rendu React :', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children

    return <main className="livekit-entry">
      <section className="card livekit-render-error" role="alert">
        <p className="eyebrow">{this.props.eyebrow || 'NetSchool'}</p>
        <h1>{this.props.titre || 'La salle n’a pas pu s’afficher'}</h1>
        <p>{this.props.description || 'La salle rencontre un problème temporaire. Réessayez de la charger ou retournez aux cours.'}</p>
        <button className="btn btn-ghost" type="button" onClick={() => window.location.reload()}>Réessayer</button>
        <a className="btn btn-sun" href={this.props.href || '/cours'}>{this.props.lien || 'Retour aux cours'}</a>
      </section>
    </main>
  }
}
