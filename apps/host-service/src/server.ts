import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { APP_NAME, DEFAULT_HTTP_PORT } from '@locallive/shared';
import {
  MEDIA_SERVER,
  generateMediaServerKeys,
  type MediaServerKeys,
} from './config.js';
import {
  PayloadTooLargeError,
  isLoopbackRequest,
  readJsonBody,
  sendJson,
} from './http.js';
import { listLanAddresses } from './lan.js';
import { STOPPED_STATUS, type MediaServerStatus } from './media-server.js';
import { SlidingWindowLimiter } from './rate-limit.js';
import { Session } from './session.js';
import { createHostToken, createViewerToken } from './tokens.js';
import { disconnectViewers as defaultDisconnectViewers } from './viewers.js';

export const VERSION = '0.0.0';

const DEVICE_ATTEMPTS_PER_MINUTE = 5;
const NETWORK_ATTEMPTS_PER_MINUTE = 30;

export interface AppServerOptions {
  session?: Session;
  keys?: MediaServerKeys;
  mediaServer?: () => MediaServerStatus;
  lanAddresses?: string[];
  isLoopback?: (req: IncomingMessage) => boolean;
  disconnectViewers?: () => Promise<number>;
  now?: () => number;
  httpPort?: number;
  mediaHttpPort?: number;
}

interface TokenRequestBody {
  role?: unknown;
  passkey?: unknown;
}

function hostnameFromHostHeader(host: string | undefined): string | null {
  if (!host) return null;
  try {
    return new URL(`http://${host}`).hostname;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function createAppServer(options: AppServerOptions = {}): Server {
  const session = options.session ?? new Session();
  const keys = options.keys ?? generateMediaServerKeys();
  const isLoopback = options.isLoopback ?? isLoopbackRequest;
  const now = options.now ?? Date.now;
  const httpPort = options.httpPort ?? DEFAULT_HTTP_PORT;
  const mediaHttpPort = options.mediaHttpPort ?? MEDIA_SERVER.httpPort;
  const lanAddresses = options.lanAddresses ?? listLanAddresses().map((entry) => entry.address);
  const mediaStatus = options.mediaServer ?? (() => STOPPED_STATUS);
  const disconnectViewers = options.disconnectViewers ?? (() => defaultDisconnectViewers(keys));

  const deviceLimiter = new SlidingWindowLimiter(
    { limit: DEVICE_ATTEMPTS_PER_MINUTE, windowMs: 60_000 },
    now,
  );
  const networkLimiter = new SlidingWindowLimiter(
    { limit: NETWORK_ATTEMPTS_PER_MINUTE, windowMs: 60_000 },
    now,
  );

  function sessionPayload(): Record<string, unknown> {
    return {
      sessionRunning: session.sessionRunning,
      passkey: session.passkey,
      viewers: 0,
      links: lanAddresses.map((address) => ({
        address,
        url: `http://${address}:${httpPort}/`,
        qrUrl: `http://${address}:${httpPort}/#${session.passkey}`,
      })),
    };
  }

  function redact(line: string): string {
    return line.split(keys.apiSecret).join('[redacted]').split(keys.apiKey).join('[redacted]');
  }

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const path = url.pathname;

    if (req.method === 'GET' && path === '/api/info') {
      sendJson(res, 200, { name: APP_NAME, version: VERSION, sessionRunning: session.sessionRunning }, VERSION);
      return;
    }

    if (req.method === 'GET' && path === '/api/health') {
      const status = mediaStatus();
      sendJson(
        res,
        200,
        {
          mediaServer: { state: status.state, restarts: status.restarts },
          viewers: 0,
          uptimeSeconds: Math.max(0, Math.floor((now() - session.startedAt) / 1000)),
        },
        VERSION,
      );
      return;
    }

    if (req.method === 'POST' && path === '/api/token') {
      let body: unknown;
      try {
        body = await readJsonBody(req);
      } catch (error) {
        if (error instanceof PayloadTooLargeError) {
          sendJson(res, 413, { error: 'payload_too_large' }, VERSION);
          return;
        }
        sendJson(res, 400, { error: 'bad_request' }, VERSION);
        return;
      }

      const request: TokenRequestBody = isRecord(body) ? body : {};
      if (request.role !== 'viewer' && request.role !== 'host') {
        sendJson(res, 400, { error: 'invalid_role' }, VERSION);
        return;
      }

      if (request.role === 'host') {
        if (!isLoopback(req)) {
          sendJson(res, 403, { error: 'host_loopback_only' }, VERSION);
          return;
        }
        session.markHostJoined(now());
        const token = await createHostToken(keys);
        sendJson(
          res,
          200,
          { url: `ws://localhost:${mediaHttpPort}`, token, room: MEDIA_SERVER.room },
          VERSION,
        );
        return;
      }

      const device = req.socket.remoteAddress ?? 'unknown';
      const deviceCheck = deviceLimiter.check(device);
      const networkCheck = networkLimiter.check('all');
      if (!deviceCheck.allowed || !networkCheck.allowed) {
        const retryAfterSeconds = Math.max(deviceCheck.retryAfterSeconds, networkCheck.retryAfterSeconds);
        sendJson(
          res,
          429,
          { error: 'too_many_attempts', retryAfterSeconds },
          VERSION,
          { 'Retry-After': String(retryAfterSeconds) },
        );
        return;
      }

      const passkey = typeof request.passkey === 'string' ? request.passkey : '';
      if (!session.check(passkey)) {
        deviceLimiter.record(device);
        networkLimiter.record('all');
        sendJson(res, 401, { error: 'bad_passkey' }, VERSION);
        return;
      }

      deviceLimiter.reset(device);
      const hostname = hostnameFromHostHeader(req.headers.host) ?? lanAddresses[0] ?? 'localhost';
      const token = await createViewerToken(keys);
      sendJson(
        res,
        200,
        { url: `ws://${hostname}:${mediaHttpPort}`, token, room: MEDIA_SERVER.room },
        VERSION,
      );
      return;
    }

    if (req.method === 'GET' && path === '/api/session') {
      if (!isLoopback(req)) {
        sendJson(res, 403, { error: 'loopback_only' }, VERSION);
        return;
      }
      sendJson(res, 200, sessionPayload(), VERSION);
      return;
    }

    if (req.method === 'POST' && path === '/api/session/rotate') {
      if (!isLoopback(req)) {
        sendJson(res, 403, { error: 'loopback_only' }, VERSION);
        return;
      }

      let body: unknown;
      try {
        body = await readJsonBody(req);
      } catch (error) {
        if (error instanceof PayloadTooLargeError) {
          sendJson(res, 413, { error: 'payload_too_large' }, VERSION);
          return;
        }
        sendJson(res, 400, { error: 'bad_request' }, VERSION);
        return;
      }

      const disconnectAll = isRecord(body) && body.disconnectAll === true;
      session.rotate();
      let disconnected = 0;
      if (disconnectAll) {
        try {
          disconnected = await disconnectViewers();
        } catch {
          disconnected = 0;
        }
      }
      sendJson(res, 200, { ...sessionPayload(), disconnected }, VERSION);
      return;
    }

    if (req.method === 'GET' && path === '/api/diagnostics') {
      if (!isLoopback(req)) {
        sendJson(res, 403, { error: 'loopback_only' }, VERSION);
        return;
      }
      const status = mediaStatus();
      sendJson(
        res,
        200,
        {
          version: VERSION,
          node: process.version,
          platform: `${process.platform}-${process.arch}`,
          addresses: lanAddresses,
          ports: {
            http: httpPort,
            mediaHttp: mediaHttpPort,
            mediaTcp: MEDIA_SERVER.rtcTcpPort,
            mediaUdp: MEDIA_SERVER.rtcUdpPort,
          },
          session: {
            running: session.sessionRunning,
            rotations: session.rotations,
            uptimeSeconds: Math.max(0, Math.floor((now() - session.startedAt) / 1000)),
          },
          mediaServer: {
            state: status.state,
            pid: status.pid,
            restarts: status.restarts,
            logs: status.logs.map(redact),
          },
        },
        VERSION,
      );
      return;
    }

    sendJson(res, 404, { error: 'not_found' }, VERSION);
  }

  return createServer((req, res) => {
    handle(req, res).catch(() => {
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'internal_error' }, VERSION);
      } else {
        res.end();
      }
    });
  });
}
