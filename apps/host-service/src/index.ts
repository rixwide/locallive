import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_HTTP_PORT } from '@locallive/shared';
import { generateMediaServerKeys } from './config.js';
import { listLanAddresses, primaryLanAddress } from './lan.js';
import { MediaServerSupervisor, STOPPED_STATUS } from './media-server.js';
import { VERSION, createAppServer } from './server.js';
import { Session } from './session.js';

const port = Number(process.env.PORT ?? DEFAULT_HTTP_PORT);
const bind = process.env.HOST ?? '0.0.0.0';
const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const keys = generateMediaServerKeys();
const session = new Session();
const addresses = listLanAddresses();

function findMediaServerBinary(): string | null {
  const executable = process.platform === 'win32' ? 'livekit-server.exe' : 'livekit-server';
  const candidates = [
    process.env.LIVEKIT_BINARY,
    join(repoRoot, '.tools', 'livekit', executable),
    join(repoRoot, 'vendor', 'livekit', executable),
  ].filter((value): value is string => Boolean(value));
  return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

const binary = findMediaServerBinary();
const supervisor = binary
  ? new MediaServerSupervisor({ binaryPath: binary, keys, nodeIp: primaryLanAddress() })
  : null;

if (supervisor) {
  supervisor.start().catch((error: unknown) => {
    console.error(`[locallive] media server failed to start: ${String(error)}`);
  });
} else {
  console.warn('[locallive] livekit-server binary not found; set LIVEKIT_BINARY to start it');
}

const server = createAppServer({
  session,
  keys,
  mediaServer: () => supervisor?.status ?? STOPPED_STATUS,
  lanAddresses: addresses.map((entry) => entry.address),
});

server.listen(port, bind, () => {
  console.log(`[locallive] host service ${VERSION} on http://${bind}:${port}`);
  for (const entry of addresses) {
    console.log(`[locallive] viewer link: http://${entry.address}:${port}/ (${entry.interfaceName})`);
  }
});

async function shutdown(signal: string): Promise<void> {
  console.log(`[locallive] ${signal} received, stopping`);
  await supervisor?.stop();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  process.exit(0);
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));
