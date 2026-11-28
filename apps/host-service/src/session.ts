import { randomInt, timingSafeEqual } from 'node:crypto';
import { PASSKEY_LENGTH, isValidPasskey } from '@locallive/shared';

const PASSKEY_RANGE = 10 ** PASSKEY_LENGTH;

/** A uniformly random PASSKEY_LENGTH-digit passkey, zero padded. */
export function generatePasskey(): string {
  return randomInt(0, PASSKEY_RANGE).toString().padStart(PASSKEY_LENGTH, '0');
}

/**
 * The in-memory session for v0.1: one room, one passkey.
 * Nothing is persisted; a restart creates a new passkey.
 */
export class Session {
  readonly startedAt: number;
  #passkey: string;
  #rotations = 0;
  #hostJoinedAt: number | null = null;

  constructor(passkey: string = generatePasskey(), startedAt: number = Date.now()) {
    this.#passkey = passkey;
    this.startedAt = startedAt;
  }

  get passkey(): string {
    return this.#passkey;
  }

  get rotations(): number {
    return this.#rotations;
  }

  /** True once the host page has asked for a host token. */
  get sessionRunning(): boolean {
    return this.#hostJoinedAt !== null;
  }

  get hostJoinedAt(): number | null {
    return this.#hostJoinedAt;
  }

  markHostJoined(at: number = Date.now()): void {
    this.#hostJoinedAt ??= at;
  }

  /** Replace the passkey. Returns the new one. */
  rotate(): string {
    this.#passkey = generatePasskey();
    this.#rotations += 1;
    return this.#passkey;
  }

  /** Constant-time comparison, so a wrong guess cannot be timed. */
  check(candidate: string): boolean {
    if (!isValidPasskey(candidate)) return false;
    const given = Buffer.from(candidate, 'utf8');
    const expected = Buffer.from(this.#passkey, 'utf8');
    return given.length === expected.length && timingSafeEqual(given, expected);
  }
}
