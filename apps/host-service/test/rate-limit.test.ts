import { describe, expect, it } from 'vitest';
import { SlidingWindowLimiter } from '../src/rate-limit.js';

describe('SlidingWindowLimiter', () => {
  it('allows attempts up to the limit, then blocks', () => {
    const now = 0;
    const limiter = new SlidingWindowLimiter({ limit: 3, windowMs: 60_000 }, () => now);

    expect(limiter.check('device').allowed).toBe(true);
    limiter.record('device');
    limiter.record('device');
    limiter.record('device');

    const blocked = limiter.check('device');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(60);
  });

  it('counts devices separately', () => {
    const now = 0;
    const limiter = new SlidingWindowLimiter({ limit: 1, windowMs: 60_000 }, () => now);
    limiter.record('a');
    expect(limiter.check('a').allowed).toBe(false);
    expect(limiter.check('b').allowed).toBe(true);
  });

  it('frees the window as attempts age out', () => {
    let now = 0;
    const limiter = new SlidingWindowLimiter({ limit: 1, windowMs: 60_000 }, () => now);
    limiter.record('device');
    expect(limiter.check('device').allowed).toBe(false);

    now = 30_000;
    expect(limiter.check('device').retryAfterSeconds).toBe(30);

    now = 60_001;
    expect(limiter.check('device').allowed).toBe(true);
  });

  it('resets a key', () => {
    const now = 0;
    const limiter = new SlidingWindowLimiter({ limit: 1, windowMs: 60_000 }, () => now);
    limiter.record('device');
    expect(limiter.check('device').allowed).toBe(false);
    limiter.reset('device');
    expect(limiter.check('device').allowed).toBe(true);
  });
});
