import { createServer, type Server } from 'node:http';
import { APP_NAME } from '@locallive/shared';

export const VERSION = '0.0.0';

/**
 * Phase 0 skeleton. Phase 2 adds: passkey, token, session and health endpoints,
 * LAN address detection and the media server supervisor. See docs/API.md.
 */
export function createAppServer(): Server {
  return createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/api/info') {
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'X-LocalLive-Version': VERSION,
      });
      res.end(JSON.stringify({ name: APP_NAME, version: VERSION, sessionRunning: false }));
      return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
  });
}
