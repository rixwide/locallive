import { describe, expect, it } from 'vitest';
import { STOPPED_STATUS } from '../src/media-server.js';
import { Session } from '../src/session.js';
import { decodeToken, postJson, startServer, type TokenResponse } from './helpers.js';

const keys = { apiKey: 'test-api-key', apiSecret: 'test-api-secret' };
const stopped = () => STOPPED_STATUS;

describe('POST /api/token', () => {
  it('issues a subscribe-only viewer token for the right passkey', async () => {
    const server = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: stopped,
      isLoopback: () => false,
      lanAddresses: ['192.168.1.10'],
    });
    try {
      const res = await postJson(`${server.baseUrl}/api/token`, { role: 'viewer', passkey: '123456' });
      expect(res.status).toBe(200);

      const body = (await res.json()) as TokenResponse;
      expect(body.room).toBe('main');
      expect(body.url).toBe('ws://127.0.0.1:7880');

      const grant = decodeToken(body.token);
      expect(grant.video.canPublish).toBe(false);
      expect(grant.video.canSubscribe).toBe(true);
      expect(grant.video.room).toBe('main');
    } finally {
      await server.close();
    }
  });

  it('rejects a wrong passkey and locks the device after five guesses', async () => {
    const server = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: stopped,
      isLoopback: () => false,
    });
    try {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const res = await postJson(`${server.baseUrl}/api/token`, { role: 'viewer', passkey: '000000' });
        expect(res.status).toBe(401);
      }

      const blocked = await postJson(`${server.baseUrl}/api/token`, { role: 'viewer', passkey: '000000' });
      expect(blocked.status).toBe(429);
      expect(blocked.headers.get('retry-after')).toBeTruthy();

      const body = (await blocked.json()) as { error: string; retryAfterSeconds: number };
      expect(body.error).toBe('too_many_attempts');
      expect(body.retryAfterSeconds).toBeGreaterThan(0);
    } finally {
      await server.close();
    }
  });

  it('also rate-limits the correct passkey while the device is locked', async () => {
    const server = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: stopped,
      isLoopback: () => false,
    });
    try {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        await postJson(`${server.baseUrl}/api/token`, { role: 'viewer', passkey: '000000' });
      }
      const res = await postJson(`${server.baseUrl}/api/token`, { role: 'viewer', passkey: '123456' });
      expect(res.status).toBe(429);
    } finally {
      await server.close();
    }
  });

  it('issues host tokens only to loopback requests', async () => {
    const remote = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: stopped,
      isLoopback: () => false,
    });
    try {
      const res = await postJson(`${remote.baseUrl}/api/token`, { role: 'host' });
      expect(res.status).toBe(403);
      expect(((await res.json()) as { error: string }).error).toBe('host_loopback_only');
    } finally {
      await remote.close();
    }

    const local = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: stopped,
      isLoopback: () => true,
    });
    try {
      const res = await postJson(`${local.baseUrl}/api/token`, { role: 'host' });
      expect(res.status).toBe(200);

      const body = (await res.json()) as TokenResponse;
      expect(body.url).toBe('ws://localhost:7880');
      expect(decodeToken(body.token).video.canPublish).toBe(true);
    } finally {
      await local.close();
    }
  });

  it('rejects malformed requests', async () => {
    const server = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: stopped,
      isLoopback: () => false,
    });
    try {
      const noRole = await postJson(`${server.baseUrl}/api/token`, { passkey: '123456' });
      expect(noRole.status).toBe(400);

      const badJson = await fetch(`${server.baseUrl}/api/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{not json',
      });
      expect(badJson.status).toBe(400);
    } finally {
      await server.close();
    }
  });
});

describe('session and health endpoints', () => {
  it('hides the session from non-loopback requests', async () => {
    const server = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: stopped,
      isLoopback: () => false,
    });
    try {
      const res = await fetch(`${server.baseUrl}/api/session`);
      expect(res.status).toBe(403);
      expect(JSON.stringify(await res.json())).not.toContain('123456');
    } finally {
      await server.close();
    }
  });

  it('returns the passkey and viewer links to the host', async () => {
    const server = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: stopped,
      isLoopback: () => true,
      lanAddresses: ['192.168.1.10', '10.0.0.5'],
    });
    try {
      const res = await fetch(`${server.baseUrl}/api/session`);
      expect(res.status).toBe(200);

      const body = (await res.json()) as {
        passkey: string;
        links: Array<{ address: string; url: string; qrUrl: string }>;
      };
      expect(body.passkey).toBe('123456');
      expect(body.links).toHaveLength(2);
      expect(body.links[0]?.url).toBe('http://192.168.1.10:3000/');
      expect(body.links[0]?.qrUrl).toBe('http://192.168.1.10:3000/#123456');
    } finally {
      await server.close();
    }
  });

  it('rotates the passkey and invalidates the old one', async () => {
    const session = new Session('123456');
    const server = await startServer({
      session,
      keys,
      mediaServer: stopped,
      isLoopback: () => true,
      disconnectViewers: async () => 0,
    });
    try {
      const rotated = await postJson(`${server.baseUrl}/api/session/rotate`, { disconnectAll: false });
      expect(rotated.status).toBe(200);

      const body = (await rotated.json()) as { passkey: string; disconnected: number };
      expect(body.passkey).not.toBe('123456');
      expect(body.disconnected).toBe(0);

      const oldPasskey = await postJson(`${server.baseUrl}/api/token`, {
        role: 'viewer',
        passkey: '123456',
      });
      expect(oldPasskey.status).toBe(401);

      const newPasskey = await postJson(`${server.baseUrl}/api/token`, {
        role: 'viewer',
        passkey: body.passkey,
      });
      expect(newPasskey.status).toBe(200);
    } finally {
      await server.close();
    }
  });

  it('reports health without a passkey', async () => {
    const server = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: () => ({ ...STOPPED_STATUS, state: 'running', pid: 42 }),
      isLoopback: () => false,
    });
    try {
      const res = await fetch(`${server.baseUrl}/api/health`);
      expect(res.status).toBe(200);

      const body = (await res.json()) as {
        mediaServer: { state: string; restarts: number };
        viewers: number;
      };
      expect(body.mediaServer.state).toBe('running');
      expect(body.viewers).toBe(0);
      expect(JSON.stringify(body)).not.toMatch(/passkey/i);
    } finally {
      await server.close();
    }
  });

  it('reports sessionRunning once the host has a token', async () => {
    const server = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: stopped,
      isLoopback: () => true,
    });
    try {
      const before = (await (await fetch(`${server.baseUrl}/api/info`)).json()) as {
        sessionRunning: boolean;
      };
      expect(before.sessionRunning).toBe(false);

      await postJson(`${server.baseUrl}/api/token`, { role: 'host' });

      const after = (await (await fetch(`${server.baseUrl}/api/info`)).json()) as {
        sessionRunning: boolean;
      };
      expect(after.sessionRunning).toBe(true);
    } finally {
      await server.close();
    }
  });

  it('diagnostics never leak the passkey or media keys', async () => {
    const server = await startServer({
      session: new Session('123456'),
      keys,
      mediaServer: () => ({
        state: 'running',
        pid: 42,
        restarts: 0,
        logs: [`configured ${keys.apiKey}`, `secret ${keys.apiSecret}`],
      }),
      isLoopback: () => true,
    });
    try {
      const res = await fetch(`${server.baseUrl}/api/diagnostics`);
      expect(res.status).toBe(200);

      const text = await res.text();
      expect(text).not.toContain('123456');
      expect(text).not.toContain(keys.apiKey);
      expect(text).not.toContain(keys.apiSecret);
      expect(text).toContain('[redacted]');
    } finally {
      await server.close();
    }
  });
});
