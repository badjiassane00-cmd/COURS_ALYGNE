import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { LiveKitRoom, RoomAudioRenderer, VideoConference } from '@livekit/components-react'
import { demanderAccesLivePublic, estConnecte, obtenirLive, obtenirStatutDemandeLivePublic, rejoindreLive, rejoindreLivePublic, terminerLive } from '../api.js'

export default function LiveRoom() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [live, setLive] = useState(null)
  const [credentials, setCredentials] = useState(null)
  const [guestRequestId, setGuestRequestId] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function joinAsUser() {
    setError(''); setLoading(true)
    try {
      const result = await rejoindreLive(sessionId)
      if (result.status === 'waiting') { setCredentials(null); setError('Votre demande est en attente de l’accord du professeur. Cliquez sur « Vérifier mon accès » après son acceptation.'); return }
      setCredentials(result)
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }
  async function joinAsGuest(event) {
    event.preventDefault(); setError(''); setLoading(true)
    try {
      if (live?.access_mode === 'waiting_room') {
        const request = await demanderAccesLivePublic(sessionId, name.trim())
        setGuestRequestId(request.request_id)
        return
      }
      setCredentials(await rejoindreLivePublic(sessionId, name.trim()))
    }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  useEffect(() => {
    let cancelled = false
    obtenirLive(sessionId).then(async (current) => {
      if (cancelled) return
      setLive(current)
      if (current.status !== 'live') { setError('Ce live est terminé.'); return }
      if (estConnecte() || current.access_mode !== 'public') await joinAsUser()
    }).catch((e) => { if (!cancelled) setError(e.message) }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [sessionId])

  useEffect(() => {
    if (!guestRequestId) return undefined
    let cancelled = false
    let timer
    async function verifierDemande() {
      try {
        const result = await obtenirStatutDemandeLivePublic(sessionId, guestRequestId)
        if (cancelled) return
        if (result.status === 'allowed') setCredentials(result)
        else if (result.status === 'rejected') setError('Le professeur a refusé votre demande d’accès.')
        else timer = window.setTimeout(verifierDemande, 3000)
      } catch (e) {
        if (!cancelled) setError(e.message)
      }
    }
    verifierDemande()
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [guestRequestId, sessionId])

  async function endLive() {
    try { await terminerLive(sessionId); navigate('/formateur', { replace: true }) }
    catch (e) { setError(e.message) }
  }

  if (credentials) return <main className="livekit-page">
    <header className="livekit-header"><strong>🔴 Live Alygne</strong><div className="row"><Link className="btn btn-ghost" to={live?.course_id ? `/cours/${live.course_id}` : '/cours'}>Quitter la salle</Link>{localStorage.getItem('role') === 'teacher' && <button className="btn btn-coral" onClick={endLive}>Terminer le live</button>}</div></header>
    <LiveKitRoom token={credentials.participant_token} serverUrl={credentials.server_url} connect audio video onError={(e) => setError(e.message)} onDisconnected={() => {}}>
      <VideoConference />
      <RoomAudioRenderer />
    </LiveKitRoom>
    {error && <p role="alert" className="livekit-error">{error}</p>}
  </main>

  return <main className="livekit-entry">
    <div className="card" style={{ width: 'min(520px, 100%)' }}>
      <Link to="/cours" className="muted">← Retour aux cours</Link>
      <h1 style={{ marginTop: 20 }}>Rejoindre le live</h1>
      {loading && <p className="muted" style={{ marginTop: 12 }}>Connexion à la salle…</p>}
      {['public', 'waiting_room'].includes(live?.access_mode) && !credentials && !estConnecte() && !guestRequestId && <form onSubmit={joinAsGuest} style={{ marginTop: 20 }}><div className="field"><label htmlFor="guest-name">Votre nom</label><input id="guest-name" required maxLength="80" value={name} onChange={(e) => setName(e.target.value)} /></div><button className="btn btn-sun" disabled={loading}>{loading ? 'Envoi…' : live.access_mode === 'waiting_room' ? 'Demander l’accès' : 'Entrer dans le live'}</button></form>}
      {guestRequestId && !error && !credentials && <p role="status" className="chip teal" style={{ display: 'block', marginTop: 16, padding: 12 }}>Demande envoyée. Cette page rejoindra le live dès que le professeur acceptera.</p>}
      {!estConnecte() && !['public', 'waiting_room'].includes(live?.access_mode) && <p style={{ marginTop: 16 }}>Connectez-vous avec un compte apprenant inscrit pour rejoindre cette séance. <Link to={`/login?next=${encodeURIComponent(`/live/${sessionId}`)}`}>Se connecter</Link></p>}
      {error && <p role="status" className="chip coral" style={{ display: 'block', marginTop: 16, padding: 12 }}>{error}</p>}
      {live?.access_mode === 'waiting_room' && estConnecte() && !credentials && <button className="btn btn-sun" style={{ marginTop: 16 }} disabled={loading} onClick={joinAsUser}>Vérifier mon accès</button>}
    </div>
  </main>
}
