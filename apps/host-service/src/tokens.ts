import { randomBytes } from 'node:crypto';
import { AccessToken } from 'livekit-server-sdk';
import { MEDIA_SERVER, TOKEN_TTL_SECONDS, type MediaServerKeys } from './config.js';

function identity(prefix: string): string {
  return `${prefix}-${randomBytes(4).toString('hex')}`;
}

/** Viewer tokens may only subscribe. */
export async function createViewerToken(
  keys: MediaServerKeys,
  room: string = MEDIA_SERVER.room,
): Promise<string> {
  const token = new AccessToken(keys.apiKey, keys.apiSecret, {
    identity: identity('viewer'),
    ttl: TOKEN_TTL_SECONDS,
  });
  token.addGrant({ roomJoin: true, room, canPublish: false, canSubscribe: true });
  return token.toJwt();
}

/** Host tokens may publish and subscribe. Only issued to loopback requests. */
export async function createHostToken(
  keys: MediaServerKeys,
  room: string = MEDIA_SERVER.room,
): Promise<string> {
  const token = new AccessToken(keys.apiKey, keys.apiSecret, {
    identity: identity('host'),
    ttl: TOKEN_TTL_SECONDS,
  });
  token.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });
  return token.toJwt();
}
