import { useEffect, useState } from 'react'
import { creerLeconModule, creerModuleCours, obtenirCours, supprimerModuleCours } from '../api.js'

export default function EditeurContenuCours({ cours }) {
  const [ouvert, setOuvert] = useState(false)
  const [modules, setModules] = useState(cours.modules ?? [])
  const [moduleId, setModuleId] = useState(cours.modules?.[0]?.id ?? '')
  const [titreModule, setTitreModule] = useState('')
  const [descriptionModule, setDescriptionModule] = useState('')
  const [titreChapitre, setTitreChapitre] = useState('')
  const [contenuChapitre, setContenuChapitre] = useState('')
  const [chargement, setChargement] = useState(false)
  const [moduleSuppression, setModuleSuppression] = useState('')
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    setModules(cours.modules ?? [])
    setModuleId((current) => cours.modules?.some((module) => module.id === current) ? current : (cours.modules?.[0]?.id ?? ''))
  }, [cours.id, cours.modules])

  useEffect(() => {
    if (!ouvert || !cours.published || modules.length) return
    let actif = true
    obtenirCours(cours.id).then((resultat) => {
      if (actif) {
        const modulesCharges = resultat.modules ?? []
        setModules(modulesCharges)
        setModuleId((current) => modulesCharges.some((module) => module.id === current) ? current : (modulesCharges[0]?.id ?? ''))
      }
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
      const chapitre = await creerLeconModule(moduleId, { title: titreChapitre.trim(), content: contenuChapitre.trim() || null })
      setModules((current) => current.map((module) => module.id === moduleId ? { ...module, lessons: [...(module.lessons ?? []), chapitre] } : module))
      setTitreChapitre(''); setContenuChapitre('')
      setMessage('Le chapitre a été ajouté.')
    } catch (error) { setErreur(error.message) } finally { setChargement(false) }
  }

  async function supprimerModule(module) {
    const contientChapitres = (module.lessons?.length ?? 0) > 0
    const confirmation = window.confirm(
      contientChapitres
        ? `Supprimer « ${module.title} » et ses ${module.lessons.length} chapitre(s) ? Cette action est définitive.`
        : `Supprimer le module « ${module.title} » ? Cette action est définitive.`,
    )
    if (!confirmation) return

    setErreur(''); setMessage(''); setModuleSuppression(module.id)
    try {
      await supprimerModuleCours(module.id)
      const modulesRestants = modules.filter((item) => item.id !== module.id)
      setModules(modulesRestants)
      if (moduleId === module.id) setModuleId(modulesRestants[0]?.id ?? '')
      setMessage('Le module a été supprimé.')
    } catch (error) {
      setErreur(error.message || 'La suppression du module a échoué. Réessayez.')
    } finally {
      setModuleSuppression('')
    }
  }

  const nombreChapitres = modules.reduce((total, module) => total + (module.lessons?.length ?? 0), 0)

  return <div className="course-content-editor">
    <button type="button" className="btn btn-ghost btn-sm course-program-toggle" aria-expanded={ouvert} onClick={() => { setErreur(''); setMessage(''); setOuvert((value) => !value) }}>
      <span aria-hidden="true">▤</span>{ouvert ? 'Fermer le programme' : 'Organiser le programme'}
      <span className="course-program-count">{modules.length} modules</span>
    </button>
    {ouvert && <div className="course-content-editor-panel">
      <div className="course-program-header">
        <div><span className="section-kicker">STRUCTURE DU COURS</span><h4>Votre programme</h4><p className="muted">Organisez les modules et ajoutez des chapitres à chacun.</p></div>
        <div className="course-program-stats"><strong>{String(modules.length).padStart(2, '0')}</strong><span>modules</span><i /><strong>{String(nombreChapitres).padStart(2, '0')}</strong><span>chapitres</span></div>
      </div>
      {modules.length > 0 ? <ol className="course-module-list">{modules.map((module, index) => <li className={`course-module-card${module.id === moduleId ? ' is-selected' : ''}`} key={module.id}>
        <span className="course-module-number">{String(index + 1).padStart(2, '0')}</span>
        <div className="course-module-copy"><strong>{module.title}</strong>{module.description && <p>{module.description}</p>}<span>{module.lessons?.length ?? 0} {(module.lessons?.length ?? 0) === 1 ? 'chapitre' : 'chapitres'}</span></div>
        <div className="course-module-actions">
          <button type="button" className="btn btn-ghost btn-sm course-module-select" aria-pressed={module.id === moduleId} onClick={() => { setModuleId(module.id); document.getElementById(`lesson-form-${cours.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }}>{module.id === moduleId ? 'Sélectionné' : 'Ajouter un chapitre'}</button>
          <button type="button" className="btn btn-ghost btn-sm course-module-delete" disabled={chargement || Boolean(moduleSuppression)} onClick={() => supprimerModule(module)} aria-label={`Supprimer le module ${module.title}`}>{moduleSuppression === module.id ? 'Suppression…' : 'Supprimer'}</button>
        </div>
      </li>)}</ol> : <div className="course-module-empty"><span aria-hidden="true">＋</span><div><strong>Votre programme commence ici</strong><p className="muted">Créez le premier module pour structurer cette formation.</p></div></div>}
      <div className="course-editor-forms-grid">
        <form onSubmit={ajouterModule} className="course-content-form course-module-form">
          <span className="section-kicker">ÉTAPE 01</span><h5>Ajouter un module</h5>
          <label className="field"><span>Titre du module</span><input required minLength={2} maxLength={160} value={titreModule} onChange={(event) => setTitreModule(event.target.value)} placeholder="Ex. Les bases du design" /></label>
          <label className="field"><span>Description <em>facultative</em></span><textarea maxLength={10000} rows={2} value={descriptionModule} onChange={(event) => setDescriptionModule(event.target.value)} placeholder="Ce que les apprenants vont découvrir…" /></label>
          <button className="btn btn-sun btn-sm" disabled={chargement}>{chargement ? 'Enregistrement…' : '＋ Ajouter ce module'}</button>
        </form>
        {modules.length > 0 && <form id={`lesson-form-${cours.id}`} onSubmit={ajouterLecon} className="course-content-form course-lesson-form">
          <span className="section-kicker">ÉTAPE 02</span><h5>Ajouter un chapitre au module</h5>
          <label className="field"><span>Module</span><select required value={moduleId} onChange={(event) => setModuleId(event.target.value)}><option value="">Choisir un module</option>{modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}</select></label>
          <label className="field"><span>Titre du chapitre</span><input required minLength={2} maxLength={160} value={titreChapitre} onChange={(event) => setTitreChapitre(event.target.value)} placeholder="Ex. Comprendre les fondamentaux" /></label>
          <label className="field"><span>Contenu ou lien vidéo</span><textarea maxLength={50000} rows={3} value={contenuChapitre} onChange={(event) => setContenuChapitre(event.target.value)} placeholder="Contenu pédagogique ou URL https://… d’une vidéo" /><small className="muted">YouTube, Vimeo et les vidéos MP4, WebM ou OGG sont pris en charge.</small></label>
          <button className="btn btn-ghost btn-sm" disabled={chargement || !moduleId}>{chargement ? 'Enregistrement…' : '＋ Ajouter ce chapitre'}</button>
        </form>}
      </div>
      {erreur && <p className="chip coral course-content-feedback" role="alert">{erreur}</p>}
      {message && <p className="chip teal course-content-feedback" role="status">{message}</p>}
      <p className="sm muted course-content-limit">Les médias doivent être hébergés sur un service externe et accessibles par URL HTTPS.</p>
    </div>}
  </div>
}
