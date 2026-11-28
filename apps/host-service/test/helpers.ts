import type { AddressInfo } from 'node:net';
import { createAppServer, type AppServerOptions } from '../src/server.js';

export interface TestServer {
  baseUrl: string;
  close: () => Promise<void>;
}

export async function startServer(options: AppServerOptions = {}): Promise<TestServer> {
  const server = createAppServer(options);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
      }),
  };
}

export function postJson(url: string, body: unknown): Promise<Response> {
  return fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export interface TokenResponse {
  url: string;
  token: string;
  room: string;
}

export interface TokenGrant {
  video: { roomJoin: boolean; room: string; canPublish: boolean; canSubscribe: boolean };
}

export function decodeToken(token: string): TokenGrant {
  const payload = token.split('.')[1];
  if (!payload) throw new Error('token has no payload');
  return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as TokenGrant;
}
