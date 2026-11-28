import { spawn, type ChildProcess } from 'node:child_process';
import { MEDIA_SERVER, type MediaServerKeys } from './config.js';

export type MediaServerState = 'stopped' | 'starting' | 'running' | 'stopping' | 'failed';

export interface MediaServerStatus {
  state: MediaServerState;
  pid: number | null;
  restarts: number;
  logs: string[];
}

export interface MediaServerOptions {
  binaryPath: string;
  keys: MediaServerKeys;
  nodeIp?: string | null;
  udpPort?: number;
  logLines?: number;
  readyTimeoutMs?: number;
  maxRestarts?: number;
}

export const STOPPED_STATUS: MediaServerStatus = {
  state: 'stopped',
  pid: null,
  restarts: 0,
  logs: [],
};

export function buildMediaServerArgs(options: Pick<MediaServerOptions, 'nodeIp' | 'udpPort'>): string[] {
  const args = [
    '--bind',
    '0.0.0.0',
    '--udp-port',
    String(options.udpPort ?? MEDIA_SERVER.rtcUdpPort),
  ];
  if (options.nodeIp) args.push('--node-ip', options.nodeIp);
  return args;
}

/** Keys go through the environment so they never appear in the process list. */
export function mediaServerEnv(
  keys: MediaServerKeys,
  base: NodeJS.ProcessEnv = process.env,
): NodeJS.ProcessEnv {
  return { ...base, LIVEKIT_KEYS: `${keys.apiKey}: ${keys.apiSecret}` };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Runs the bundled media server: start, wait until it answers, restart on crash.
 * It never touches media itself; it only supervises the process.
 */
export class MediaServerSupervisor {
  readonly #options: MediaServerOptions;
  #child: ChildProcess | null = null;
  #state: MediaServerState = 'stopped';
  #logs: string[] = [];
  #restarts = 0;
  #stopping = false;
  #restartTimer: NodeJS.Timeout | null = null;

  constructor(options: MediaServerOptions) {
    this.#options = options;
  }

  get status(): MediaServerStatus {
    return {
      state: this.#state,
      pid: this.#child?.pid ?? null,
      restarts: this.#restarts,
      logs: [...this.#logs],
    };
  }

  async start(): Promise<void> {
    if (this.#child) return;

    this.#stopping = false;
    this.#state = 'starting';

    const child = spawn(this.#options.binaryPath, buildMediaServerArgs(this.#options), {
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
      env: mediaServerEnv(this.#options.keys),
    });
    this.#child = child;

    child.stdout?.on('data', (chunk: Buffer) => this.#append(chunk));
    child.stderr?.on('data', (chunk: Buffer) => this.#append(chunk));
    child.once('error', (error: Error) => {
      this.#append(Buffer.from(`media server failed to start: ${error.message}`));
      this.#state = 'failed';
      this.#child = null;
    });
    child.once('exit', (code, signal) => {
      this.#append(Buffer.from(`media server exited (code=${code ?? 'null'}, signal=${signal ?? 'null'})`));
      this.#child = null;
      if (this.#stopping) {
        this.#state = 'stopped';
        return;
      }
      this.#state = 'failed';
      this.#scheduleRestart();
    });

    await this.#waitForReady();
    if (this.#child) this.#state = 'running';
  }

  async stop(): Promise<void> {
    this.#stopping = true;
    if (this.#restartTimer) {
      clearTimeout(this.#restartTimer);
      this.#restartTimer = null;
    }

    const child = this.#child;
    if (!child) {
      this.#state = 'stopped';
      return;
    }

    this.#state = 'stopping';
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, 3000);
      timer.unref();
      child.once('exit', () => {
        clearTimeout(timer);
        resolve();
      });
      child.kill();
    });
    this.#child = null;
    this.#state = 'stopped';
  }

  async #waitForReady(): Promise<void> {
    const timeoutMs = this.#options.readyTimeoutMs ?? 30_000;
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline) {
      if (!this.#child) {
        throw new Error('media server exited before becoming ready');
      }
      try {
        const response = await fetch(`http://127.0.0.1:${MEDIA_SERVER.httpPort}/`, {
          signal: AbortSignal.timeout(500),
        });
        if (response.status < 500) return;
      } catch {
        // Not listening yet; try again shortly.
      }
      await delay(250);
    }

    this.#state = 'failed';
    this.#child?.kill();
    throw new Error(`media server did not become ready within ${timeoutMs} ms`);
  }

  #scheduleRestart(): void {
    const maxRestarts = this.#options.maxRestarts ?? 5;
    if (this.#restarts >= maxRestarts) {
      this.#append(Buffer.from('media server restart limit reached; giving up'));
      return;
    }

    this.#restarts += 1;
    const backoffMs = Math.min(30_000, 1000 * 2 ** (this.#restarts - 1));
    this.#append(Buffer.from(`restarting media server in ${backoffMs} ms (attempt ${this.#restarts})`));

    this.#restartTimer = setTimeout(() => {
      this.#restartTimer = null;
      void this.start().catch((error: unknown) => {
        this.#append(Buffer.from(`restart failed: ${String(error)}`));
      });
    }, backoffMs);
    this.#restartTimer.unref();
  }

  #append(chunk: Buffer): void {
    const limit = this.#options.logLines ?? 200;
    for (const line of chunk.toString('utf8').split(/\r?\n/)) {
      if (line.trim().length > 0) this.#logs.push(line);
    }
    if (this.#logs.length > limit) this.#logs.splice(0, this.#logs.length - limit);
  }
}
