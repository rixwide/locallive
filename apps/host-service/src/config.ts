import { randomBytes } from 'node:crypto';

/** Ports used by the bundled media server. They match docs/ARCHITECTURE.md. */
export const MEDIA_SERVER = {
  httpPort: 7880,
  rtcTcpPort: 7881,
  rtcUdpPort: 7882,
  room: 'main',
} as const;

/** Viewer and host tokens live for six hours. */
export const TOKEN_TTL_SECONDS = 6 * 60 * 60;

export interface MediaServerKeys {
  apiKey: string;
  apiSecret: string;
}

/**
 * Keys are random at every start and never written to disk or logged.
 * The media server is started with them through LIVEKIT_KEYS.
 */
export function generateMediaServerKeys(): MediaServerKeys {
  return {
    apiKey: `LK${randomBytes(6).toString('hex').toUpperCase()}`,
    apiSecret: randomBytes(32).toString('base64url'),
  };
}
