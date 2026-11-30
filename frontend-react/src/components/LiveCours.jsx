import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { demarrerLive, demandesLive, obtenirLiveCours, repondreDemandeLive, rejoindreLive, terminerLive } from '../api.js'

export default function LiveCours({ courseId, teacher = false }) {
  const navigate = useNavigate()
  const [live, setLive] = useState(null)
  const [requests, setRequests] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showStartForm, setShowStartForm] = useState(false)
  const [accessMode, setAccessMode] = useState('enrolled')

  async function refresh() {
    try {
      const current = await obtenirLiveCours(courseId)
      setLive(current)
      if (teacher && current?.access_mode === 'waiting_room') setRequests(await demandesLive(current.id))
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { refresh() }, [courseId])
  useEffect(() => {
    if (!teacher || live?.access_mode !== 'waiting_room') return undefined
    const timer = window.setInterval(() => demandesLive(live.id).then(setRequests).catch(() => {}), 5000)
    return () => window.clearInterval(timer)
  }, [teacher, live?.id, live?.access_mode])

  async function start() {
    setBusy(true); setError('')
    try {
      const started = await demarrerLive(courseId, accessMode)
      navigate(`/live/${started.id}`)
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
  async function decide(id, status) {
    try { await repondreDemandeLive(live.id, id, status); setRequests(await demandesLive(live.id)) }
    catch (e) { setError(e.message) }
  }

  return <div className="card" style={{ marginTop: 16 }}>
    <h3>🔴 Live du cours</h3>
    {teacher && !live && !showStartForm && <button className="btn btn-sun" style={{ marginTop: 12 }} onClick={() => { setError(''); setShowStartForm(true) }}>Démarrer un live</button>}
    {teacher && !live && showStartForm && <div style={{ marginTop: 14 }}>
      <div className="field"><label htmlFor={`live-access-${courseId}`}>Qui peut rejoindre ?</label><select id={`live-access-${courseId}`} value={accessMode} onChange={(event) => setAccessMode(event.target.value)}><option value="enrolled">Apprenants inscrits au cours</option><option value="public">Lien public direct, sans salle d’attente</option><option value="waiting_room">Lien public avec salle d’attente</option></select></div>
      <button className="btn btn-sun" disabled={busy} onClick={start}>{busy ? 'Création de la salle…' : 'Démarrer le live'}</button> <button className="btn btn-ghost" disabled={busy} onClick={() => setShowStartForm(false)}>Annuler</button>
    </div>}
    {live && <><p className="muted" style={{ margin: '8px 0 12px' }}>En direct · {({ enrolled: 'Apprenants inscrits', public: 'Lien public direct', waiting_room: 'Lien public avec salle d’attente' })[live.access_mode]}</p>
      {teacher ? <><button className="btn btn-ghost" onClick={() => navigator.clipboard.writeText(`${location.origin}/live/${live.id}`)}>Copier le lien du live</button> <button className="btn btn-sun" style={{ marginLeft: 8 }} onClick={() => navigate(`/live/${live.id}`)}>Rejoindre</button> <button className="btn btn-coral" style={{ marginLeft: 8 }} onClick={async () => { try { await terminerLive(live.id); setLive(null) } catch (e) { setError(e.message) } }}>Terminer</button>
        {requests.filter((r) => r.status === 'pending').map((r) => <div className="row between" key={r.id} style={{ marginTop: 12 }}><span>{r.guest_name || r.learner?.name || 'Apprenant'} demande l’accès</span><span><button className="btn btn-sun" onClick={() => decide(r.id, 'accepted')}>Accepter</button> <button className="btn btn-ghost" onClick={() => decide(r.id, 'rejected')}>Refuser</button></span></div>)}
      </> : <button className="btn btn-sun" disabled={busy} onClick={join}>{busy ? 'Vérification…' : 'Rejoindre le live'}</button>}</>}
    {error && <p role="status" className="muted" style={{ marginTop: 12 }}>{error}</p>}
  </div>
}
