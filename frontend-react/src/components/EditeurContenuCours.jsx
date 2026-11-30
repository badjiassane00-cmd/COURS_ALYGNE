import { useEffect, useState } from 'react'
import { creerLeconModule, creerModuleCours, obtenirCours } from '../api.js'

export default function EditeurContenuCours({ cours }) {
  const [ouvert, setOuvert] = useState(false)
  const [modules, setModules] = useState(cours.modules ?? [])
  const [moduleId, setModuleId] = useState('')
  const [titreModule, setTitreModule] = useState('')
  const [descriptionModule, setDescriptionModule] = useState('')
  const [titreLecon, setTitreLecon] = useState('')
  const [contenuLecon, setContenuLecon] = useState('')
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    setModules(cours.modules ?? [])
  }, [cours.id, cours.modules])

  useEffect(() => {
    if (!ouvert || !cours.published || modules.length) return
    let actif = true
    obtenirCours(cours.id).then((resultat) => {
      if (actif) setModules(resultat.modules ?? [])
    }).catch(() => {})
    return () => { actif = false }
  }, [ouvert, cours.id, cours.published, modules.length])

  async function ajouterModule(event) {
    event.preventDefault()
    setErreur(''); setMessage(''); setChargement(true)
    try {
      const module = await creerModuleCours(cours.id, { title: titreModule.trim(), description: descriptionModule.trim() || null })
      setModules((current) => [...current, module])
      setModuleId(module.id)
      setTitreModule(''); setDescriptionModule('')
      setMessage('Le module a été ajouté.')
    } catch (error) { setErreur(error.message) } finally { setChargement(false) }
  }

  async function ajouterLecon(event) {
    event.preventDefault()
    setErreur(''); setMessage(''); setChargement(true)
    try {
      const lecon = await creerLeconModule(moduleId, { title: titreLecon.trim(), content: contenuLecon.trim() || null })
      setModules((current) => current.map((module) => module.id === moduleId ? { ...module, lessons: [...(module.lessons ?? []), lecon] } : module))
      setTitreLecon(''); setContenuLecon('')
      setMessage('La leçon a été ajoutée.')
    } catch (error) { setErreur(error.message) } finally { setChargement(false) }
  }

  return <div className="course-content-editor">
    <button type="button" className="btn btn-ghost btn-sm" aria-expanded={ouvert} onClick={() => { setErreur(''); setMessage(''); setOuvert((value) => !value) }}>
      {ouvert ? 'Fermer le programme' : 'Gérer le programme'}
    </button>
    {ouvert && <div className="course-content-editor-panel">
      <h4>Programme de la formation</h4>
      {modules.length > 0 ? <ul className="course-content-list">{modules.map((module) => <li key={module.id}><strong>{module.title}</strong><span>{module.lessons?.length ?? 0} leçon(s)</span></li>)}</ul> : <p className="sm muted">Aucun module pour le moment. Commencez par en ajouter un.</p>}
      <form onSubmit={ajouterModule} className="course-content-form">
        <h5>Ajouter un module</h5>
        <label className="field"><span>Titre du module</span><input required minLength={2} maxLength={160} value={titreModule} onChange={(event) => setTitreModule(event.target.value)} placeholder="Ex. Les bases" /></label>
        <label className="field"><span>Description (facultative)</span><textarea maxLength={10000} rows={2} value={descriptionModule} onChange={(event) => setDescriptionModule(event.target.value)} /></label>
        <button className="btn btn-ghost btn-sm" disabled={chargement}>Ajouter le module</button>
      </form>
      {modules.length > 0 && <form onSubmit={ajouterLecon} className="course-content-form">
        <h5>Ajouter une leçon</h5>
        <label className="field"><span>Module</span><select required value={moduleId} onChange={(event) => setModuleId(event.target.value)}><option value="">Choisir un module</option>{modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}</select></label>
        <label className="field"><span>Titre de la leçon</span><input required minLength={2} maxLength={160} value={titreLecon} onChange={(event) => setTitreLecon(event.target.value)} /></label>
        <label className="field"><span>Texte ou lien vidéo</span><textarea maxLength={50000} rows={4} value={contenuLecon} onChange={(event) => setContenuLecon(event.target.value)} placeholder="Texte pédagogique ou URL https://… d’une vidéo" /><small className="muted">Les liens YouTube, Vimeo et les fichiers MP4, WebM ou OGG sont lus dans le cours.</small></label>
        <button className="btn btn-sun btn-sm" disabled={chargement || !moduleId}>Ajouter la leçon</button>
      </form>}
      {erreur && <p className="chip coral course-content-feedback" role="alert">{erreur}</p>}
      {message && <p className="chip teal course-content-feedback" role="status">{message}</p>}
      <p className="sm muted course-content-limit">Les médias doivent être hébergés sur un service externe et accessibles par URL HTTPS.</p>
    </div>}
  </div>
}
