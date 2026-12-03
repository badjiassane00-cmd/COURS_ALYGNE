import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { Chat, ControlBar, GridLayout, LayoutContextProvider, LiveKitRoom, ParticipantTile, RoomAudioRenderer, VideoTrack, useRoomContext, useTracks } from '@livekit/components-react'
import { RoomEvent, Track } from 'livekit-client'
import { annulerDemandeAccesLivePublic, annulerMaDemandeAccesLive, demanderAccesLivePublic, estConnecte, obtenirLive, obtenirMonProfil, obtenirStatutDemandeLivePublic, rejoindreLive, rejoindreLivePublic, terminerLive } from '../api.js'
import usePagination from '../hooks/usePagination.js'

const LIVE_TOPIC = 'netschool-live-interactions'
const LIVE_CAMERAS_PAR_PAGE = 4

// LiveKit's built-in Chat and ControlBar currently render English labels without
// exposing a locale prop. Keep the native controls and localize their DOM text,
// accessible names and tooltips within this room only.
const LIVEKIT_FRENCH_LABELS = new Map([
  ['share screen', 'Partager l’écran'], ['stop screen share', 'Arrêter le partage d’écran'],
  ['settings', 'Paramètres'], ['microphone', 'Micro'], ['camera', 'Caméra'],
  ['send', 'Envoyer'], ['enter a message', 'Écrire un message…'],
  ['full screen', 'Plein écran'], ['messages', 'Messages'],
  ['chat', 'Messages'], ['leave', 'Quitter la salle'],
  ['raise hand', 'Lever la main'], ['lower hand', 'Baisser la main'],
  ['leave room', 'Quitter la salle'], ['end live', 'Terminer le direct'],
  ['online', 'En ligne'], ['participants', 'Participants'], ['question qcm', 'Poser une question QCM'],
  ['audio device', 'Périphérique audio'], ['video device', 'Périphérique vidéo'],
  ['audio enabled', 'Micro activé'], ['audio disabled', 'Micro désactivé'],
  ['video enabled', 'Caméra activée'], ['video disabled', 'Caméra désactivée'],
  ['audio inputs', 'Entrées audio'], ['video inputs', 'Entrées vidéo'],
  ['audio', 'Audio'], ['video', 'Vidéo'],
  ['select a device', 'Sélectionner un périphérique'], ['default', 'Par défaut'],
  ['cancel', 'Annuler'], ['close', 'Fermer'], ['mute microphone', 'Désactiver le micro'],
  ['unmute microphone', 'Activer le micro'], ['turn off camera', 'Désactiver la caméra'],
  ['turn on camera', 'Activer la caméra'], ['start screen share', 'Partager l’écran'],
  ['stop sharing', 'Arrêter le partage'],
])

function localizeLiveKitRoom(root) {
  if (!root) return
  const translate = (value) => {
    const key = value.trim().replace(/[.…]+$/, '').toLowerCase()
    const translated = LIVEKIT_FRENCH_LABELS.get(key)
    return translated ? `${value.match(/^\s*/)?.[0] || ''}${translated}${value.match(/\s*$/)?.[0] || ''}` : value
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let node
  while ((node = walker.nextNode())) {
    const translated = translate(node.nodeValue || '')
    if (translated !== node.nodeValue) node.nodeValue = translated
  }
  root.querySelectorAll('[aria-label], [title], [placeholder]').forEach((element) => {
    for (const attribute of ['aria-label', 'title', 'placeholder']) {
      const value = element.getAttribute(attribute)
      if (!value) continue
      const translated = translate(value)
      if (translated !== value) element.setAttribute(attribute, translated)
    }
  })
}

function LiveInteractions({ profile, teacher, teacherIdentity, reactionDock, onError, onStageHand, onStageReaction }) {
  const room = useRoomContext()
  const [raisedHands, setRaisedHands] = useState({})
  const [reactions, setReactions] = useState([])
  const [poll, setPoll] = useState(null)
  const [votes, setVotes] = useState({})
  const [myVote, setMyVote] = useState(null)
  const [showPollForm, setShowPollForm] = useState(false)
  const [question, setQuestion] = useState('')
  const [choices, setChoices] = useState(['', '', '', ''])
  const [handRaised, setHandRaised] = useState(false)
  const [screenShareRequests, setScreenShareRequests] = useState([])
  const [shareRequestStatus, setShareRequestStatus] = useState('idle')
  const [presenceDuration, setPresenceDuration] = useState(30)
  const [presenceChallenge, setPresenceChallenge] = useState(null)
  const [presenceParticipants, setPresenceParticipants] = useState({})
  const [presenceRemaining, setPresenceRemaining] = useState(0)
  const [presenceNoticeHidden, setPresenceNoticeHidden] = useState(false)
  const identity = room.localParticipant.identity
  const displayName = profile?.name || room.localParticipant.name || 'Participant'

  async function publish(packet, destinationIdentities = []) {
    try {
      await room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(packet)), {
        reliable: true,
        topic: LIVE_TOPIC,
        destinationIdentities,
      })
    } catch (error) {
      onError(`Impossible d’envoyer cette interaction : ${error.message}`)
    }
  }

  useEffect(() => {
    function receive(payload, participant, _kind, topic) {
      if (topic !== LIVE_TOPIC) return
      try {
        const packet = JSON.parse(new TextDecoder().decode(payload))
        const senderId = participant?.identity || packet.identity
        const senderName = participant?.name || packet.name || 'Participant'
        if (!senderId) return
        // LiveKit renvoie parfois à l'émetteur son propre paquet. L'état local
        // est déjà mis à jour lors du clic : ne pas afficher la réaction deux fois.
        if (senderId === identity) return
        if (packet.type === 'screen-share-request' && teacher) {
          setScreenShareRequests((current) => current.some((request) => request.identity === senderId)
            ? current
            : [...current, { identity: senderId, name: senderName }])
        } else if (packet.type === 'screen-share-cancel' && teacher) {
          setScreenShareRequests((current) => current.filter((request) => request.identity !== senderId))
        } else if (packet.type === 'screen-share-decision' && packet.identity === identity) {
          setShareRequestStatus(packet.accepted ? 'accepted' : 'rejected')
        } else if (packet.type === 'hand') {
          onStageHand(senderId, senderName, packet.active)
          setRaisedHands((current) => {
            const next = { ...current }
            if (packet.active) next[senderId] = senderName
            else delete next[senderId]
            return next
          })
        } else if (packet.type === 'reaction') {
          const reaction = { id: `${senderId}-${Date.now()}-${Math.random()}`, name: senderName, emoji: packet.emoji }
          onStageReaction(reaction)
          setReactions((current) => [...current.slice(-5), reaction])
          window.setTimeout(() => setReactions((current) => current.filter((item) => item.id !== reaction.id)), 4000)
        } else if (packet.type === 'poll' && senderId === teacherIdentity && packet.poll?.id && Array.isArray(packet.poll.choices)) {
          setPoll(packet.poll)
          setVotes({})
          setMyVote(null)
        } else if (packet.type === 'vote' && teacher && packet.poll_id === poll?.id && Number.isInteger(packet.choice)) {
          setVotes((current) => ({ ...current, [senderId]: { name: senderName, choice: packet.choice } }))
        } else if (packet.type === 'poll-close' && senderId === teacherIdentity && packet.poll_id === poll?.id) {
          setPoll(null)
          setVotes({})
          setMyVote(null)
        } else if (packet.type === 'presence-start' && !teacher && senderId === teacherIdentity
          && typeof packet.challenge_id === 'string' && Number.isFinite(packet.expires_at)) {
          setPresenceNoticeHidden(false)
          setPresenceChallenge({
            id: packet.challenge_id,
            durationSeconds: packet.duration_seconds,
            expiresAt: packet.expires_at,
            active: packet.expires_at > Date.now(),
            answered: false,
          })
        } else if (packet.type === 'presence-response' && teacher
          && packet.challenge_id === presenceChallenge?.id
          && presenceChallenge.active && Date.now() <= presenceChallenge.expiresAt) {
          setPresenceParticipants((current) => ({
            ...current,
            [senderId]: { name: senderName, connected: true, answered: true },
          }))
        } else if (packet.type === 'presence-close' && !teacher && senderId === teacherIdentity
          && packet.challenge_id === presenceChallenge?.id) {
          setPresenceChallenge((current) => current?.id === packet.challenge_id ? { ...current, active: false, closedByTeacher: true } : current)
        }
      } catch {
        // Ignore data packets that do not match this interaction protocol.
      }
    }
    room.on(RoomEvent.DataReceived, receive)
    return () => { room.off(RoomEvent.DataReceived, receive) }
  }, [room, teacher, teacherIdentity, poll?.id, presenceChallenge, onError, identity, onStageHand, onStageReaction])

  useEffect(() => {
    if (!teacher || !poll) return undefined
    const resendPoll = (participant) => publish({ type: 'poll', poll }, [participant.identity])
    room.on(RoomEvent.ParticipantConnected, resendPoll)
    return () => { room.off(RoomEvent.ParticipantConnected, resendPoll) }
  }, [room, teacher, poll])

  useEffect(() => {
    if (!presenceChallenge?.active) return undefined
    const updateRemaining = () => {
      const remaining = Math.max(0, Math.ceil((presenceChallenge.expiresAt - Date.now()) / 1000))
      setPresenceRemaining(remaining)
      if (remaining === 0) {
        setPresenceChallenge((current) => current?.id === presenceChallenge.id ? { ...current, active: false } : current)
      }
    }
    updateRemaining()
    const timer = window.setInterval(updateRemaining, 250)
    return () => window.clearInterval(timer)
  }, [presenceChallenge?.id, presenceChallenge?.active, presenceChallenge?.expiresAt])

  useEffect(() => {
    if (!presenceChallenge || (presenceChallenge.active && !presenceChallenge.answered)) return undefined
    const timer = window.setTimeout(() => setPresenceNoticeHidden(true), 2800)
    return () => window.clearTimeout(timer)
  }, [presenceChallenge?.id, presenceChallenge?.active, presenceChallenge?.answered, presenceChallenge?.closedByTeacher])

  useEffect(() => {
    if (!teacher || !presenceChallenge?.active) return undefined
    const participantConnected = (participant) => {
      setPresenceParticipants((current) => ({
        ...current,
        [participant.identity]: current[participant.identity]
          ? { ...current[participant.identity], connected: true }
          : { name: participant.name || participant.identity, connected: true, answered: false },
      }))
      void publish({
        type: 'presence-start',
        challenge_id: presenceChallenge.id,
        duration_seconds: presenceChallenge.durationSeconds,
        expires_at: presenceChallenge.expiresAt,
      }, [participant.identity])
    }
    const participantDisconnected = (participant) => {
      setPresenceParticipants((current) => current[participant.identity]
        ? { ...current, [participant.identity]: { ...current[participant.identity], connected: false } }
        : current)
    }
    room.on(RoomEvent.ParticipantConnected, participantConnected)
    room.on(RoomEvent.ParticipantDisconnected, participantDisconnected)
    return () => {
      room.off(RoomEvent.ParticipantConnected, participantConnected)
      room.off(RoomEvent.ParticipantDisconnected, participantDisconnected)
    }
  }, [room, teacher, presenceChallenge?.id, presenceChallenge?.active, presenceChallenge?.durationSeconds, presenceChallenge?.expiresAt])

  async function toggleHand() {
    const active = !handRaised
    setHandRaised(active)
    setRaisedHands((current) => {
      const next = { ...current }
      if (active) next[identity] = displayName
      else delete next[identity]
      return next
    })
    onStageHand(identity, displayName, active)
    await publish({ type: 'hand', active, identity, name: displayName })
  }

  async function envoyerReaction(emoji) {
    const reaction = { id: `${identity}-${Date.now()}-${Math.random()}`, name: displayName, emoji }
    onStageReaction(reaction)
    setReactions((current) => [...current.slice(-5), reaction])
    window.setTimeout(() => setReactions((current) => current.filter((item) => item.id !== reaction.id)), 4000)
    await publish({ type: 'reaction', emoji, identity, name: displayName })
  }

  async function lancerQuestion(event) {
    event.preventDefault()
    const pollChoices = choices.map((value) => value.trim()).filter(Boolean)
    if (question.trim().length < 5 || pollChoices.length < 2) return
    const nextPoll = { id: crypto.randomUUID(), question: question.trim(), choices: pollChoices }
    setPoll(nextPoll)
    setVotes({})
    setMyVote(null)
    setQuestion('')
    setChoices(['', '', '', ''])
    setShowPollForm(false)
    await publish({ type: 'poll', poll: nextPoll })
  }

  async function voter(choice) {
    if (!poll || myVote !== null) return
    setMyVote(choice)
    if (teacher) setVotes((current) => ({ ...current, [identity]: { name: displayName, choice } }))
    // Les votes sont adressés au professeur : ils ne polluent pas le flux
    // partagé avec tous les participants.
    await publish({ type: 'vote', poll_id: poll.id, choice, identity, name: displayName }, teacherIdentity ? [teacherIdentity] : [])
  }

  async function terminerQuestion() {
    if (!poll) return
    await publish({ type: 'poll-close', poll_id: poll.id })
    setPoll(null)
    setVotes({})
    setMyVote(null)
  }

  async function lancerVerificationPresence(event) {
    event.preventDefault()
    const duree = Math.min(300, Math.max(5, Number(presenceDuration) || 30))
    const challenge = {
      id: crypto.randomUUID(),
      durationSeconds: duree,
      expiresAt: Date.now() + duree * 1000,
      active: true,
    }
    const participants = Object.fromEntries(Array.from(room.remoteParticipants.values(), (participant) => [
      participant.identity,
      { name: participant.name || participant.identity, connected: true, answered: false },
    ]))
    setPresenceParticipants(participants)
    setPresenceChallenge(challenge)
    await publish({
      type: 'presence-start',
      challenge_id: challenge.id,
      duration_seconds: challenge.durationSeconds,
      expires_at: challenge.expiresAt,
    })
  }

  async function repondrePresence() {
    if (!presenceChallenge?.active || presenceChallenge.answered || Date.now() > presenceChallenge.expiresAt) return
    setPresenceNoticeHidden(false)
    setPresenceChallenge((current) => current?.id === presenceChallenge.id ? { ...current, answered: true } : current)
    await publish({
      type: 'presence-response',
      challenge_id: presenceChallenge.id,
      identity,
      name: displayName,
    }, teacherIdentity ? [teacherIdentity] : [])
  }

  async function fermerVerificationPresence() {
    if (!presenceChallenge?.active) return
    setPresenceChallenge((current) => current?.id === presenceChallenge.id ? { ...current, active: false, closedByTeacher: true } : current)
    await publish({ type: 'presence-close', challenge_id: presenceChallenge.id })
  }

  async function demanderPartageEcran() {
    setShareRequestStatus('pending')
    // Diffuser la demande dans la salle évite de la perdre si l’identité
    // LiveKit du formateur diffère de son identifiant applicatif.
    await publish({ type: 'screen-share-request', identity, name: displayName })
  }

  async function annulerDemandePartageEcran() {
    await publish({ type: 'screen-share-cancel', identity, name: displayName })
    setShareRequestStatus('idle')
  }

  async function repondreDemandePartage(request, accepted) {
    setScreenShareRequests((current) => current.filter((item) => item.identity !== request.identity))
    await publish({ type: 'screen-share-decision', identity: request.identity, accepted }, [request.identity])
  }

  async function activerPartageApprenant() {
    try {
      // Le navigateur exige un clic direct de l’utilisateur pour ouvrir le
      // sélecteur de fenêtre/écran : l’acceptation du professeur ne peut pas
      // déclencher ce dialogue à sa place.
      await room.localParticipant.setScreenShareEnabled(true)
      setShareRequestStatus('sharing')
    } catch (error) {
      setShareRequestStatus('accepted')
      onError(error.name === 'NotAllowedError'
        ? 'Le partage d’écran a été refusé dans le navigateur.'
        : `Impossible de démarrer le partage d’écran : ${error.message}`)
    }
  }

  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const voteCounts = poll?.choices.map((_, index) => Object.values(votes).filter((vote) => vote.choice === index).length) || []

  return <>
    <section className="live-interactions" aria-label="Profil et interactions du direct">
      <div className="live-profile-row">
        <span className="live-profile-avatar" aria-hidden="true">{initials || 'N'}</span>
        <span className="live-profile-copy"><strong>{displayName}</strong><small>{teacher ? 'Formateur' : 'Participant'}</small></span>
        <span className="live-participant-count">{room.numParticipants} en ligne</span>
      </div>
      <div className="live-reaction-toolbar" aria-label="Participation">
        <button type="button" className={`live-hand-button${handRaised ? ' is-raised' : ''}`} aria-pressed={handRaised} onClick={toggleHand}>{handRaised ? '✋ Baisser la main' : '✋ Lever la main'}</button>
        {!teacher && shareRequestStatus === 'idle' && <button type="button" className="live-share-request-button" onClick={demanderPartageEcran}>▣ Demander le partage</button>}
      </div>
      {!teacher && <div className="live-screen-share-request" aria-live="polite">
        {shareRequestStatus === 'pending' && <div className="live-request-pending"><p className="live-share-request-status">Demande envoyée · En attente de l’accord du formateur</p><button type="button" className="btn btn-ghost btn-sm" onClick={annulerDemandePartageEcran}>Annuler</button></div>}
        {shareRequestStatus === 'rejected' && <div><p className="live-share-request-status">Le formateur a refusé votre demande.</p><button type="button" className="btn btn-ghost btn-block" onClick={demanderPartageEcran}>Faire une nouvelle demande</button></div>}
        {shareRequestStatus === 'accepted' && <div><p className="live-share-request-status">Demande acceptée. Choisissez quand partager votre écran.</p><button type="button" className="btn btn-sun btn-block" onClick={activerPartageApprenant}>Partager mon écran</button></div>}
        {shareRequestStatus === 'sharing' && <p className="live-share-request-status">Votre écran est partagé.</p>}
      </div>}
      {teacher && screenShareRequests.length > 0 && <div className="live-share-requests" aria-label="Demandes de partage d’écran">
        <strong>Demandes de partage d’écran</strong>
        {screenShareRequests.map((request) => <div className="live-share-request" key={request.identity}>
          <span>{request.name} souhaite partager son écran.</span>
          <div><button type="button" className="btn btn-sun btn-sm" onClick={() => repondreDemandePartage(request, true)}>Accepter</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => repondreDemandePartage(request, false)}>Refuser</button></div>
        </div>)}
      </div>}
      {reactionDock && createPortal(<div className="live-quick-reactions" role="group" aria-label="Envoyer une réaction">
        {[['💖', 'Envoyer un cœur'], ['👍', 'Pouce levé'], ['🎉', 'Célébrer'], ['👏', 'Applaudir'], ['😂', 'Rire'], ['😮', 'Surpris'], ['😢', 'Triste'], ['🤔', 'Réfléchir'], ['👎', 'Pouce baissé']].map(([emoji, label]) => <button type="button" key={emoji} aria-label={label} title={label} onClick={() => envoyerReaction(emoji)}>{emoji}</button>)}
      </div>, reactionDock)}
      {Object.keys(raisedHands).length > 0 && <div className="live-raised-hands" role="status"><strong>✋ Mains levées</strong><span>{Object.values(raisedHands).join(' · ')}</span></div>}
      {reactions.length > 0 && <div className="live-reaction-feed" aria-live="polite">{reactions.slice(-3).map((reaction) => <span className="live-reaction-toast" key={reaction.id}><b>{reaction.emoji}</b> {reaction.name}</span>)}</div>}
      <section className="live-presence-check" aria-label="Vérification de présence">
        {teacher ? <>
          {!presenceChallenge?.active && <form className="live-presence-launch" onSubmit={lancerVerificationPresence}>
            <label>Durée du signal (secondes)
              <input type="number" min="5" max="300" value={presenceDuration} onChange={(event) => setPresenceDuration(event.target.value)} />
            </label>
            <button type="submit" className="btn btn-sun btn-block">Je suis là · lancer le signal</button>
          </form>}
          {presenceChallenge && <div className="live-presence-results" aria-live="polite">
            <div className="live-presence-results-heading">
              <strong>{presenceChallenge.active ? `Répondez dans ${presenceRemaining} s` : 'Résultat de la vérification'}</strong>
              {presenceChallenge.active && <button type="button" className="btn btn-ghost btn-sm" onClick={fermerVerificationPresence}>Clore</button>}
            </div>
            <p>{Object.values(presenceParticipants).filter((participant) => participant.answered).length} sur {Object.keys(presenceParticipants).length} ont répondu</p>
            {Object.keys(presenceParticipants).length === 0
              ? <small>Aucun apprenant n’est connecté pour le moment.</small>
              : <ul>{Object.entries(presenceParticipants).map(([participantIdentity, participant]) => <li key={participantIdentity}>
                <span>{participant.name}</span>
                <strong className={participant.answered ? 'is-present' : 'is-absent'}>
                  {participant.answered ? 'Présent' : participant.connected ? (presenceChallenge.active ? 'En attente' : 'N’a pas répondu') : 'A quitté le live'}
                </strong>
              </li>)}</ul>}
          </div>}
        </> : null}
      </section>
      {!teacher && presenceChallenge && !presenceNoticeHidden && createPortal(
        <div className="live-presence-overlay" aria-live="assertive">
          <section className={`live-presence-popup${presenceChallenge.answered ? ' is-confirmed' : ''}`} role="status">
            {presenceChallenge.answered
              ? <><span aria-hidden="true">✓</span><strong>Présence signalée, merci !</strong></>
              : presenceChallenge.active
                ? <><strong>Le professeur vérifie les présences</strong><p>Cliquez avant la fin du compte à rebours : <b>{presenceRemaining} s</b></p><button type="button" className="btn btn-sun" onClick={repondrePresence}>Je suis là</button></>
                : <strong>{presenceChallenge.closedByTeacher ? 'Le professeur a terminé la vérification.' : 'Le temps est écoulé.'}</strong>}
          </section>
        </div>, document.body,
      )}
      <div className="live-poll-area">
        {teacher && !poll && !showPollForm && <button type="button" className="live-poll-create" onClick={() => setShowPollForm(true)}>＋ Poser une question QCM</button>}
        {teacher && showPollForm && <form className="live-poll-form" onSubmit={lancerQuestion}>
          <div className="row between"><strong>Nouvelle question</strong><button type="button" className="live-icon-button" aria-label="Fermer" onClick={() => setShowPollForm(false)}>×</button></div>
          <label>Question<input required minLength={5} maxLength={240} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ex. Quel élément structure une page HTML ?" /></label>
          {choices.map((choice, index) => <label key={index}>Choix {index + 1}<input maxLength={100} value={choice} onChange={(event) => setChoices((current) => current.map((value, item) => item === index ? event.target.value : value))} placeholder={`Réponse ${index + 1}`} /></label>)}
          <button type="submit" className="btn btn-sun btn-block" disabled={choices.filter((choice) => choice.trim()).length < 2}>Lancer le QCM</button>
        </form>}
        {poll && <div className="live-poll-card" role="group" aria-label="Question à choix multiples">
          <div className="live-poll-heading"><span>QUIZ EN DIRECT</span>{teacher && <button type="button" className="live-icon-button" aria-label="Terminer le QCM" onClick={terminerQuestion}>×</button>}</div>
          <strong>{poll.question}</strong>
          <div className="live-poll-choices">{poll.choices.map((choice, index) => <button type="button" key={`${poll.id}-${index}`} className={`live-poll-choice${myVote === index ? ' is-selected' : ''}`} disabled={myVote !== null} onClick={() => voter(index)}><span>{choice}</span>{teacher && <b>{voteCounts[index] || 0}</b>}</button>)}</div>
          {myVote !== null && !teacher && <small role="status">Réponse envoyée. Merci !</small>}
          {teacher && <small>{Object.keys(votes).length} réponse{Object.keys(votes).length > 1 ? 's' : ''}</small>}
        </div>}
      </div>
    </section>
    <div className="livekit-chat-stream" aria-label="Commentaires du direct"><Chat /></div>
  </>
}

function LivePrejoin({ onJoin, onCancel }) {
  const [video, setVideo] = useState(false)
  const [audio, setAudio] = useState(false)
  const [stream, setStream] = useState(null)
  const [deviceError, setDeviceError] = useState('')
  const previewRef = useRef(null)

  useEffect(() => {
    if (!video && !audio) {
      setStream(null)
      setDeviceError('')
      return undefined
    }
    let active = true
    let currentStream
    const getUserMedia = navigator.mediaDevices?.getUserMedia
    if (!getUserMedia) {
      setDeviceError('La prévisualisation des périphériques n’est pas disponible dans ce navigateur.')
      return () => { active = false }
    }
    getUserMedia.call(navigator.mediaDevices, { video, audio })
      .then((mediaStream) => {
        currentStream = mediaStream
        if (active) setStream(mediaStream)
        else mediaStream.getTracks().forEach((track) => track.stop())
      })
      .catch((error) => {
        if (active) setDeviceError(error.name === 'NotAllowedError'
          ? 'Autorisez l’accès au périphérique dans le navigateur ou laissez-le désactivé.'
          : `Périphérique indisponible : ${error.message}`)
      })
    return () => {
      active = false
      currentStream?.getTracks().forEach((track) => track.stop())
    }
  }, [video, audio])

  useEffect(() => {
    if (previewRef.current) previewRef.current.srcObject = stream
  }, [stream])

  function join() {
    stream?.getTracks().forEach((track) => track.stop())
    onJoin({ audio, video })
  }

  return createPortal(<main className="live-prejoin-backdrop live-learner-prejoin-backdrop" role="presentation">
    <section className="live-prejoin-dialog" role="dialog" aria-modal="true" aria-labelledby="live-learner-prejoin-title">
      <div className="live-prejoin-heading"><div><span className="section-kicker">AVANT DE REJOINDRE</span><h3 id="live-learner-prejoin-title">Préparez votre participation</h3><p className="muted">Votre caméra et votre micro sont désactivés. Activez ceux que vous souhaitez utiliser.</p></div></div>
      <div className="live-prejoin-preview">{video && stream?.getVideoTracks().length ? <video ref={previewRef} autoPlay muted playsInline /> : <div className="live-prejoin-camera-off"><span aria-hidden="true">▣</span><strong>Caméra désactivée</strong><small>Vous pourrez l’activer pendant le direct.</small></div>}</div>
      <div className="live-prejoin-devices">
        <label><input type="checkbox" checked={video} onChange={(event) => setVideo(event.target.checked)} /><span><strong>Caméra</strong><small>{video ? 'Activée' : 'Désactivée'}</small></span></label>
        <label><input type="checkbox" checked={audio} onChange={(event) => setAudio(event.target.checked)} /><span><strong>Micro</strong><small>{audio ? 'Activé' : 'Désactivé'}</small></span></label>
      </div>
      {deviceError && <p className="chip coral live-prejoin-error" role="alert">{deviceError}</p>}
      <div className="live-prejoin-actions"><button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler et quitter</button><button type="button" className="btn btn-sun" onClick={join}>Rejoindre le live</button></div>
    </section>
  </main>, document.body)
}

function LiveMeeting({ live, teacher, profile, onEnd, onError }) {
  const [stageHands, setStageHands] = useState({})
  const [stageReactions, setStageReactions] = useState([])
  const roomLayoutRef = useRef(null)
  const [reactionDock, setReactionDock] = useState(null)
  const onStageHand = useCallback((identity, name, active) => {
    setStageHands((current) => {
      const next = { ...current }
      if (active) next[identity] = name
      else delete next[identity]
      return next
    })
  }, [])
  const onStageReaction = useCallback((reaction) => {
    setStageReactions((current) => [...current.slice(-4), reaction])
    window.setTimeout(() => setStageReactions((current) => current.filter((item) => item.id !== reaction.id)), 4000)
  }, [])
  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: false },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ], { onlySubscribed: false })
  const screenShareTrack = tracks.find((track) => track.source === Track.Source.ScreenShare)
  const cameraTracks = tracks.filter((track) => track.source === Track.Source.Camera)
  const cameraPagination = usePagination(cameraTracks, LIVE_CAMERAS_PAR_PAGE)

  useEffect(() => {
    const root = roomLayoutRef.current
    if (!root) return undefined
    localizeLiveKitRoom(root)
    const observer = new MutationObserver(() => localizeLiveKitRoom(root))
    observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] })
    return () => observer.disconnect()
  }, [])

  return <LayoutContextProvider><div ref={roomLayoutRef} lang="fr" className="livekit-room-layout">
    <header className="livekit-header">
      <strong className="livekit-live-status"><span aria-hidden="true">●</span> <span>En direct</span></strong>
      <div className="row livekit-header-actions">
        <Link className="btn btn-ghost" to={live?.course_id ? `/cours/${live.course_id}` : '/cours'}>Quitter la salle</Link>
        {teacher && <button className="btn btn-coral" onClick={onEnd}>Terminer le direct</button>}
      </div>
    </header>
    <div className="livekit-meeting-content">
      <section className="livekit-stage" aria-label="Vidéo de la réunion">
        <div className={`livekit-stage-video${screenShareTrack ? ' is-sharing' : ''}`} data-camera-count={cameraPagination.items.length}>
          {screenShareTrack
            ? <div className="live-presentation-layout">
              <div className="live-presentation-main"><VideoTrack trackRef={screenShareTrack} /></div>
              {cameraTracks.length > 0 && <div className="live-presentation-cameras"><GridLayout tracks={cameraPagination.items}><ParticipantTile /></GridLayout></div>}
            </div>
            : cameraTracks.length > 0
              ? <GridLayout tracks={cameraPagination.items}><ParticipantTile /></GridLayout>
              : <div className="live-stage-empty"><span aria-hidden="true">◉</span><strong>La caméra est désactivée</strong><small>Vous pouvez suivre les commentaires et le partage d’écran.</small></div>}
          {Object.keys(stageHands).length > 0 && <div className="live-stage-hands" aria-live="polite">✋ {Object.values(stageHands).slice(0, 3).join(' · ')}{Object.keys(stageHands).length > 3 ? ` +${Object.keys(stageHands).length - 3}` : ''}</div>}
          <div className="live-stage-reactions" aria-live="polite">{stageReactions.slice(-4).map((reaction) => <span className="live-stage-reaction" key={reaction.id} title={reaction.name}>{reaction.emoji}<small>{reaction.name}</small></span>)}</div>
          {cameraPagination.total > LIVE_CAMERAS_PAR_PAGE && <nav className="live-camera-pagination" aria-label="Pagination des participants avec caméra">
            <span>{cameraPagination.start}–{cameraPagination.end} / {cameraPagination.total} caméras</span>
            <button type="button" disabled={cameraPagination.page <= 1} onClick={() => cameraPagination.setPage((current) => Math.max(1, current - 1))}>Précédent</button>
            <strong aria-live="polite">{cameraPagination.page} / {cameraPagination.pageCount}</strong>
            <button type="button" disabled={cameraPagination.page >= cameraPagination.pageCount} onClick={() => cameraPagination.setPage((current) => Math.min(cameraPagination.pageCount, current + 1))}>Suivant</button>
          </nav>}
        </div>
        <ControlBar
          variation="verbose"
          controls={{ microphone: true, camera: true, screenShare: teacher, chat: false, leave: false, settings: true }}
          onDeviceError={({ error }) => onError(`Impossible d’activer ce périphérique : ${error.message}`)}
        />
        <div ref={setReactionDock} className="live-meet-reaction-dock" aria-label="Réactions rapides" />
      </section>
      <aside className="livekit-sidebar" aria-label="Chat et interactions du direct">
        <LiveInteractions profile={profile} teacher={teacher} teacherIdentity={live?.teacher_id} reactionDock={reactionDock} onError={onError} onStageHand={onStageHand} onStageReaction={onStageReaction} />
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
  const [waitingForApproval, setWaitingForApproval] = useState(false)
  const [name, setName] = useState('')
  const [profile, setProfile] = useState(null)
  const [mediaPreferences, setMediaPreferences] = useState({ audio: false, video: false })
  const [readyToJoin, setReadyToJoin] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const isTeacher = (profile?.role ?? localStorage.getItem('role')) === 'teacher'

  useEffect(() => {
    if (!credentials) return
    if (!isTeacher) {
      setMediaPreferences({ audio: false, video: false })
      setReadyToJoin(false)
      return
    }
    try { setMediaPreferences(JSON.parse(sessionStorage.getItem(`live-media:${sessionId}`) || '{"audio":false,"video":false}')) }
    catch { setMediaPreferences({ audio: false, video: false }) }
    setReadyToJoin(true)
  }, [credentials, isTeacher, sessionId])

  function confirmJoin(preferences) {
    setMediaPreferences(preferences)
    setReadyToJoin(true)
  }

  async function joinAsUser() {
    setError(''); setLoading(true)
    try {
      const result = await rejoindreLive(sessionId)
      if (result.status === 'waiting') { setCredentials(null); setWaitingForApproval(true); setError('Votre demande est en attente de l’accord du professeur. Cliquez sur « Vérifier mon accès » après son acceptation.'); return }
      setWaitingForApproval(false)
      setCredentials(result)
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }
  async function joinAsGuest(event) {
    event.preventDefault(); setError(''); setLoading(true)
    try {
      setProfile({ name: name.trim(), role: 'guest' })
      if (live?.access_mode === 'waiting_room') {
        const request = await demanderAccesLivePublic(sessionId, name.trim())
        setGuestRequestId(request.request_id)
        return
      }
      setCredentials(await rejoindreLivePublic(sessionId, name.trim()))
    }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  async function cancelAccessRequest() {
    setError('')
    setLoading(true)
    try {
      if (guestRequestId) await annulerDemandeAccesLivePublic(sessionId, guestRequestId)
      else if (estConnecte() && live?.access_mode === 'waiting_room') await annulerMaDemandeAccesLive(sessionId)
      setGuestRequestId('')
      setWaitingForApproval(false)
      setCredentials(null)
      navigate(live?.course_id ? `/cours/${live.course_id}` : '/cours', { replace: true })
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  useEffect(() => {
    let cancelled = false
    obtenirLive(sessionId).then(async (current) => {
      if (cancelled) return
      setLive(current)
      if (estConnecte()) {
        const currentProfile = await obtenirMonProfil()
        if (cancelled) return
        setProfile(currentProfile)
      }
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
    if (!guestRequestId || credentials) return undefined
    let cancelled = false
    let timer
    async function verifierDemande() {
      try {
        const result = await obtenirStatutDemandeLivePublic(sessionId, guestRequestId)
        if (cancelled) return
        if (result.status === 'allowed') { setCredentials(result); return }
        else if (result.status === 'rejected') setError('Le professeur a refusé votre demande d’accès.')
        else timer = window.setTimeout(verifierDemande, 3000)
      } catch (e) {
        if (!cancelled) setError(e.message)
      }
    }
    verifierDemande()
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [guestRequestId, sessionId, credentials])

  async function endLive() {
    try { await terminerLive(sessionId); navigate('/formateur', { replace: true }) }
    catch (e) { setError(e.message) }
  }

  if (credentials && readyToJoin) return <main className="livekit-page">
    <LiveKitRoom token={credentials.participant_token} serverUrl={credentials.server_url} connect audio={mediaPreferences.audio === true} video={mediaPreferences.video === true} onError={(e) => setError(e.message)} onDisconnected={() => {}}>
      <LiveMeeting live={live} teacher={isTeacher} profile={profile} onEnd={endLive} onError={setError} />
    </LiveKitRoom>
    {error && <p role="alert" className="livekit-error">{error}</p>}
  </main>

  if (credentials && !readyToJoin) return <LivePrejoin onJoin={confirmJoin} onCancel={cancelAccessRequest} />

  return <main className="livekit-entry">
    <div className="card" style={{ width: 'min(520px, 100%)' }}>
      <Link to="/cours" className="muted">← Retour aux cours</Link>
      <h1 style={{ marginTop: 20 }}>Rejoindre le live</h1>
      {loading && <p className="muted" style={{ marginTop: 12 }}>Connexion à la salle…</p>}
      {live?.status === 'scheduled' && <p role="status" className="chip teal" style={{ display: 'block', marginTop: 16, padding: 12 }}>📅 Direct prévu le {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(live.scheduled_at))}. Cette page rejoindra la salle automatiquement dès son démarrage.</p>}
      {live?.status === 'live' && ['public', 'waiting_room'].includes(live?.access_mode) && !credentials && !estConnecte() && !guestRequestId && <form onSubmit={joinAsGuest} style={{ marginTop: 20 }}><div className="field"><label htmlFor="guest-name">Votre nom</label><input id="guest-name" required maxLength="80" value={name} onChange={(e) => setName(e.target.value)} /></div><button className="btn btn-sun" disabled={loading}>{loading ? 'Envoi…' : live.access_mode === 'waiting_room' ? 'Demander l’accès' : 'Entrer dans le live'}</button></form>}
      {guestRequestId && !error && !credentials && <div className="live-request-pending" role="status"><p className="chip teal" style={{ display: 'block', padding: 12 }}>Demande envoyée. Cette page rejoindra le live dès que le professeur acceptera.</p><button className="btn btn-ghost" disabled={loading} onClick={cancelAccessRequest}>{loading ? 'Annulation…' : 'Annuler ma demande'}</button></div>}
      {!estConnecte() && !['public', 'waiting_room'].includes(live?.access_mode) && <p style={{ marginTop: 16 }}>Connectez-vous avec un compte apprenant inscrit pour rejoindre cette séance. <Link to={`/login?next=${encodeURIComponent(`/live/${sessionId}`)}`}>Se connecter</Link></p>}
      {error && <p role="status" className="chip coral" style={{ display: 'block', marginTop: 16, padding: 12 }}>{error}</p>}
      {live?.access_mode === 'waiting_room' && estConnecte() && !credentials && <div className="live-request-pending"><button className="btn btn-sun" disabled={loading} onClick={joinAsUser}>Vérifier mon accès</button>{waitingForApproval && <button className="btn btn-ghost" disabled={loading} onClick={cancelAccessRequest}>{loading ? 'Annulation…' : 'Annuler ma demande'}</button>}</div>}
    </div>
  </main>
}
