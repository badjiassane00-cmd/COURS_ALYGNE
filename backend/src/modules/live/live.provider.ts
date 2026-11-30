import { AccessToken, RoomServiceClient } from 'livekit-server-sdk'
import { env } from '../../config/env.js'
import { AppError } from '../../shared/errors.js'

export interface ILiveProvider {
  createRoom(roomName: string): Promise<string>
  deleteRoom(serverUrl: string, roomName: string): Promise<void>
  createParticipantToken(
    roomName: string,
    identity: string,
    name: string,
  ): Promise<string>
}

export class LiveKitProvider implements ILiveProvider {
  private configuration() {
    if (!env.LIVEKIT_URL || !env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET) {
      throw new AppError(
        503,
        'LIVEKIT_NOT_CONFIGURED',
        'Configurez LIVEKIT_URL, LIVEKIT_API_KEY et LIVEKIT_API_SECRET dans backend/.env.',
      )
    }
    return { url: env.LIVEKIT_URL, key: env.LIVEKIT_API_KEY, secret: env.LIVEKIT_API_SECRET }
  }

  async createRoom(roomName: string): Promise<string> {
    const { url, key, secret } = this.configuration()
    await new RoomServiceClient(this.httpUrl(url), key, secret).createRoom({
      name: roomName,
      emptyTimeout: 300,
      maxParticipants: 100,
    })
    return url
  }

  async deleteRoom(serverUrl: string, roomName: string): Promise<void> {
    const { key, secret } = this.configuration()
    await new RoomServiceClient(this.httpUrl(serverUrl), key, secret).deleteRoom(roomName)
  }

  async createParticipantToken(roomName: string, identity: string, name: string): Promise<string> {
    const { key, secret } = this.configuration()
    const token = new AccessToken(key, secret, { identity, name, ttl: '2h' })
    token.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true, canPublishData: true })
    return token.toJwt()
  }

  private httpUrl(url: string): string {
    return url.replace(/^wss:/, 'https:').replace(/^ws:/, 'http:')
  }
}
