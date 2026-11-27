// Spike S1: throw-away static server + token endpoint. Uses LiveKit DEV keys. Never ship this.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AccessToken } from 'livekit-server-sdk';

const PORT = Number(process.env.PORT ?? 3000);
const KEY = process.env.LK_KEY ?? 'devkey';
const SECRET = process.env.LK_SECRET ?? 'secret';
const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const LOOPBACK = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname === '/token') {
      const isHost = url.searchParams.get('role') === 'host';
      if (isHost && !LOOPBACK.includes(req.socket.remoteAddress)) {
        res.writeHead(403).end('host token only from this machine');
        return;
      }
      const at = new AccessToken(KEY, SECRET, {
        identity: `${isHost ? 'host' : 'viewer'}-${Math.random().toString(36).slice(2, 8)}`,
      });
      at.addGrant({ roomJoin: true, room: 'main', canPublish: isHost, canSubscribe: true });
      const hostname = (req.headers.host ?? 'localhost').split(':')[0];
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ url: `ws://${hostname}:7880`, token: await at.toJwt() }));
      return;
    }

    const file = normalize(url.pathname === '/' ? '/viewer.html' : url.pathname);
    const body = await readFile(join(ROOT, file));
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(PORT, '0.0.0.0', () => console.log(`S1 spike on http://0.0.0.0:${PORT}`));
