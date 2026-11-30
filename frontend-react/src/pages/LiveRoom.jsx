import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Chat, ControlBar, GridLayout, LayoutContextProvider, LiveKitRoom, ParticipantTile, RoomAudioRenderer, useTracks } from '@livekit/components-react'
import { Track } from 'livekit-client'
import { demanderAccesLivePublic, estConnecte, obtenirLive, obtenirStatutDemandeLivePublic, rejoindreLive, rejoindreLivePublic, terminerLive } from '../api.js'

function LiveMeeting({ live, teacher, onEnd, onError }) {
  const [shareExpanded, setShareExpanded] = useState(false)
  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: true },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ], { onlySubscribed: false })
  const screenShareTrack = tracks.find((track) => track.source === Track.Source.ScreenShare)

  useEffect(() => {
    if (!screenShareTrack) setShareExpanded(false)
  }, [screenShareTrack])

  return <LayoutContextProvider><div className={`livekit-room-layout${shareExpanded ? ' is-share-expanded' : ''}`}>
    <header className="livekit-header">
      <strong><span aria-hidden="true">🔴</span> Live NetSchool</strong>
      <div className="row livekit-header-actions">
        <Link className="btn btn-ghost" to={live?.course_id ? `/cours/${live.course_id}` : '/cours'}>Quitter la salle</Link>
        {teacher && <button className="btn btn-coral" onClick={onEnd}>Terminer le live</button>}
      </div>
    </header>
    <div className={`livekit-meeting-content${shareExpanded ? ' is-share-expanded' : ''}`}>
      <section className="livekit-stage" aria-label="Vidéo de la réunion">
        <div className="livekit-stage-video">
          {shareExpanded && screenShareTrack
            ? <ParticipantTile className="livekit-expanded-share" trackRef={screenShareTrack} />
            : <GridLayout tracks={tracks}><ParticipantTile /></GridLayout>}
          {screenShareTrack && <button
            type="button"
            className="btn btn-ghost livekit-share-expand"
            onClick={() => setShareExpanded((expanded) => !expanded)}
            aria-pressed={shareExpanded}
          >{shareExpanded ? 'Réduire le partage' : 'Agrandir le partage'}</button>}
        </div>
        <ControlBar
          variation="verbose"
          controls={{ microphone: true, camera: true, screenShare: true, chat: false, leave: false, settings: true }}
          onDeviceError={({ error }) => onError(`Impossible d’activer ce périphérique : ${error.message}`)}
        />
      </section>
      <aside className="livekit-chat-panel" aria-label="Commentaires du direct">
        <Chat />
      </aside>
    </div>
    <RoomAudioRenderer />
  </div></LayoutContextProvider>
}

export default function LiveRoom() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [live, setLive] = useState(null)
  const [credentials, setCredentials] = useState(null)
  const [guestRequestId, setGuestRequestId] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const isTeacher = localStorage.getItem('role') === 'teacher'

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
      if (current.status === 'scheduled') return
      if (current.status !== 'live') { setError('Ce live est terminé.'); return }
      if (estConnecte()) await joinAsUser()
    }).catch((e) => { if (!cancelled) setError(e.message) }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [sessionId])

  useEffect(() => {
    if (live?.status !== 'scheduled') return undefined
    let cancelled = false
    const timer = window.setInterval(async () => {
      try {
        const current = await obtenirLive(sessionId)
        if (cancelled) return
        setLive(current)
        if (current.status === 'live') {
          setError('')
          if (estConnecte()) await joinAsUser()
        } else if (current.status === 'ended') {
          setError('Ce direct a été annulé ou terminé.')
        }
      } catch (e) { if (!cancelled) setError(e.message) }
    }, 8000)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [live?.status, sessionId])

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
    <LiveKitRoom token={credentials.participant_token} serverUrl={credentials.server_url} connect audio={false} video={false} onError={(e) => setError(e.message)} onDisconnected={() => {}}>
      <LiveMeeting live={live} teacher={isTeacher} onEnd={endLive} onError={setError} />
    </LiveKitRoom>
    {error && <p role="alert" className="livekit-error">{error}</p>}
  </main>

  return <main className="livekit-entry">
    <div className="card" style={{ width: 'min(520px, 100%)' }}>
      <Link to="/cours" className="muted">← Retour aux cours</Link>
      <h1 style={{ marginTop: 20 }}>Rejoindre le live</h1>
      {loading && <p className="muted" style={{ marginTop: 12 }}>Connexion à la salle…</p>}
      {live?.status === 'scheduled' && <p role="status" className="chip teal" style={{ display: 'block', marginTop: 16, padding: 12 }}>📅 Direct prévu le {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(live.scheduled_at))}. Cette page rejoindra la salle automatiquement dès son démarrage.</p>}
      {live?.status === 'live' && ['public', 'waiting_room'].includes(live?.access_mode) && !credentials && !estConnecte() && !guestRequestId && <form onSubmit={joinAsGuest} style={{ marginTop: 20 }}><div className="field"><label htmlFor="guest-name">Votre nom</label><input id="guest-name" required maxLength="80" value={name} onChange={(e) => setName(e.target.value)} /></div><button className="btn btn-sun" disabled={loading}>{loading ? 'Envoi…' : live.access_mode === 'waiting_room' ? 'Demander l’accès' : 'Entrer dans le live'}</button></form>}
      {guestRequestId && !error && !credentials && <p role="status" className="chip teal" style={{ display: 'block', marginTop: 16, padding: 12 }}>Demande envoyée. Cette page rejoindra le live dès que le professeur acceptera.</p>}
      {!estConnecte() && !['public', 'waiting_room'].includes(live?.access_mode) && <p style={{ marginTop: 16 }}>Connectez-vous avec un compte apprenant inscrit pour rejoindre cette séance. <Link to={`/login?next=${encodeURIComponent(`/live/${sessionId}`)}`}>Se connecter</Link></p>}
      {error && <p role="status" className="chip coral" style={{ display: 'block', marginTop: 16, padding: 12 }}>{error}</p>}
      {live?.access_mode === 'waiting_room' && estConnecte() && !credentials && <button className="btn btn-sun" style={{ marginTop: 16 }} disabled={loading} onClick={joinAsUser}>Vérifier mon accès</button>}
    </div>
  </main>
}
