import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { createAppServer } from '../src/server.js';

const server = createAppServer();
let baseUrl = '';

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

it('GET /api/info returns the app name and never a passkey', async () => {
  const res = await fetch(`${baseUrl}/api/info`);
  expect(res.status).toBe(200);
  expect(res.headers.get('x-locallive-version')).toBeTruthy();
  const body = (await res.json()) as Record<string, unknown>;
  expect(body.name).toBe('LocalLive');
  expect(JSON.stringify(body)).not.toMatch(/passkey/i);
});

it('unknown routes return 404', async () => {
  const res = await fetch(`${baseUrl}/nope`);
  expect(res.status).toBe(404);
});
