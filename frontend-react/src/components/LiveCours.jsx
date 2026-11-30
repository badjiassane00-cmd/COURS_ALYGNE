import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  activerLiveProgramme,
  demarrerLive,
  demandesLive,
  obtenirLiveCours,
  rejoindreLive,
  repondreDemandeLive,
  terminerLive,
} from '../api.js'

function dateDirecte(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
  }).format(new Date(value))
}

function heureLocaleMinimum() {
  const heure = new Date(Date.now() + 60_000)
  heure.setMinutes(heure.getMinutes() - heure.getTimezoneOffset())
  return heure.toISOString().slice(0, 16)
}

export default function LiveCours({ courseId, teacher = false }) {
  const navigate = useNavigate()
  const [live, setLive] = useState(null)
  const [requests, setRequests] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showStartForm, setShowStartForm] = useState(false)
  const [accessMode, setAccessMode] = useState('enrolled')
  const [scheduledLocal, setScheduledLocal] = useState('')

  async function refresh() {
    try {
      const current = await obtenirLiveCours(courseId)
      setLive(current)
      setError('')
      if (teacher && current?.status === 'live' && current.access_mode === 'waiting_room') {
        setRequests(await demandesLive(current.id))
      }
    } catch (e) { setError(e.message) }
  }

  useEffect(() => {
    refresh()
    const timer = window.setInterval(refresh, 15000)
    return () => window.clearInterval(timer)
  }, [courseId, teacher])

  useEffect(() => {
    if (!teacher || live?.status !== 'live' || live?.access_mode !== 'waiting_room') return undefined
    const timer = window.setInterval(() => demandesLive(live.id).then(setRequests).catch(() => {}), 5000)
    return () => window.clearInterval(timer)
  }, [teacher, live?.id, live?.status, live?.access_mode])

  async function start() {
    setBusy(true); setError('')
    try {
      const scheduledAt = scheduledLocal ? new Date(scheduledLocal).toISOString() : null
      const result = await demarrerLive(courseId, accessMode, scheduledAt)
      if (result.status === 'scheduled') {
        setLive(result)
        setShowStartForm(false)
      } else {
        navigate(`/live/${result.id}`)
      }
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  async function activate() {
    setBusy(true); setError('')
    try {
      await activerLiveProgramme(live.id)
      navigate(`/live/${live.id}`)
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  async function join() {
    if (live.access_mode === 'public') { navigate(`/live/${live.id}`); return }
    setBusy(true); setError('')
    try {
      const result = await rejoindreLive(live.id)
      if (result.status === 'allowed') navigate(`/live/${live.id}`)
      else setError(result.status === 'waiting' ? 'Demande envoyée. Vous pourrez rejoindre après acceptation du professeur.' : 'Votre demande a été refusée.')
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  async function cancelSchedule() {
    setBusy(true); setError('')
    try { await terminerLive(live.id); setLive(null) }
    catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  async function decide(id, status) {
    try { await repondreDemandeLive(live.id, id, status); setRequests(await demandesLive(live.id)) }
    catch (e) { setError(e.message) }
  }

  const scheduled = live?.status === 'scheduled'
  const schedulePassed = scheduled && new Date(live.scheduled_at).getTime() <= Date.now()
  const liveUrl = live ? `${location.origin}/live/${live.id}` : ''

  return <div className={`card live-course-panel${scheduled ? ' is-scheduled' : ''}${!teacher && live ? ' for-learner' : ''}`}>
    <div className="live-course-title-row">
      <h3>🔴 Live du cours</h3>
      {scheduled && <span className="live-scheduled-badge">{schedulePassed ? 'À DÉMARRER' : 'À VENIR'}</span>}
      {live?.status === 'live' && <span className="live-now-badge">EN DIRECT</span>}
    </div>

    {teacher && !live && !showStartForm && <button className="btn btn-sun" style={{ marginTop: 12 }} onClick={() => { setError(''); setShowStartForm(true) }}>Programmer ou démarrer un direct</button>}

    {teacher && !live && showStartForm && <div className="live-schedule-form" style={{ marginTop: 14 }}>
      <div className="field"><label htmlFor={`live-access-${courseId}`}>Accès au direct</label><select id={`live-access-${courseId}`} value={accessMode} onChange={(event) => setAccessMode(event.target.value)}><option value="enrolled">Apprenants inscrits au cours</option><option value="public">Lien public direct, sans salle d’attente</option><option value="waiting_room">Lien public avec salle d’attente</option></select></div>
      <div className="field"><label htmlFor={`live-date-${courseId}`}>Date et heure <span className="muted">(facultatif)</span></label><input id={`live-date-${courseId}`} type="datetime-local" min={heureLocaleMinimum()} value={scheduledLocal} onChange={(event) => setScheduledLocal(event.target.value)} /><small className="muted">Laissez vide pour démarrer maintenant. Le direct apparaîtra dans le catalogue des apprenants.</small></div>
      <div className="row live-schedule-actions"><button className="btn btn-sun" disabled={busy} onClick={start}>{busy ? 'Enregistrement…' : scheduledLocal ? 'Programmer le direct' : 'Démarrer maintenant'}</button><button className="btn btn-ghost" disabled={busy} onClick={() => setShowStartForm(false)}>Annuler</button></div>
    </div>}

    {live && <div className="live-course-content">
      {scheduled ? <>
        <p className="live-course-date">📅 {dateDirecte(live.scheduled_at)}</p>
        <p className="muted">{teacher ? 'Le lien est prêt à être partagé. La salle s’ouvrira quand vous démarrerez le direct.' : schedulePassed ? 'L’horaire prévu est passé. Le direct apparaîtra ici dès que le professeur démarrera la salle.' : 'Revenez sur cette page pour rejoindre le direct dès que le professeur démarre.'}</p>
      </> : <p className="muted live-course-date">En direct · {({ enrolled: 'Apprenants inscrits', public: 'Lien public direct', waiting_room: 'Lien public avec salle d’attente' })[live.access_mode]}</p>}

      {teacher ? <div className="live-course-actions">
        <button className="btn btn-ghost" onClick={() => navigator.clipboard.writeText(liveUrl).then(() => setError('Lien copié.')).catch(() => setError('Copiez ce lien depuis la barre d’adresse : ' + liveUrl))}>Copier le lien du direct</button>
        {scheduled
          ? <><button className="btn btn-sun" disabled={busy} onClick={activate}>{busy ? 'Ouverture…' : 'Démarrer le direct'}</button><button className="btn btn-ghost" disabled={busy} onClick={cancelSchedule}>Annuler la programmation</button></>
          : <><button className="btn btn-sun" onClick={() => navigate(`/live/${live.id}`)}>Rejoindre</button><button className="btn btn-coral" onClick={cancelSchedule}>Terminer</button></>}
      </div> : !scheduled && <button className="btn btn-sun" disabled={busy} onClick={join}>{busy ? 'Vérification…' : 'Rejoindre le live'}</button>}

      {teacher && !scheduled && live.access_mode === 'waiting_room' && requests.filter((r) => r.status === 'pending').map((r) => <div className="row between" key={r.id} style={{ marginTop: 12 }}><span>{r.guest_name || r.learner?.name || 'Apprenant'} demande l’accès</span><span><button className="btn btn-sun" onClick={() => decide(r.id, 'accepted')}>Accepter</button> <button className="btn btn-ghost" onClick={() => decide(r.id, 'rejected')}>Refuser</button></span></div>)}
    </div>}

    {error && <p role="status" className="muted" style={{ marginTop: 12 }}>{error}</p>}
  </div>
}
