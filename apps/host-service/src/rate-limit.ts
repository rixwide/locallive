export interface RateLimitRule {
  /** Maximum number of recorded attempts inside the window. */
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  /** Whole seconds until the oldest attempt leaves the window. */
  retryAfterSeconds: number;
}

/**
 * Sliding-window limiter used for wrong passkey guesses.
 * The clock is injectable so tests do not sleep.
 */
export class SlidingWindowLimiter {
  readonly #rule: RateLimitRule;
  readonly #now: () => number;
  readonly #hits = new Map<string, number[]>();

  constructor(rule: RateLimitRule, now: () => number = Date.now) {
    this.#rule = rule;
    this.#now = now;
  }

  #recent(key: string): number[] {
    const cutoff = this.#now() - this.#rule.windowMs;
    const hits = this.#hits.get(key);
    if (!hits) return [];
    return hits.filter((at) => at > cutoff);
  }

  check(key: string): RateLimitResult {
    const recent = this.#recent(key);
    if (recent.length < this.#rule.limit) return { allowed: true, retryAfterSeconds: 0 };

    const oldest = recent[0] ?? this.#now();
    const remainingMs = oldest + this.#rule.windowMs - this.#now();
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(remainingMs / 1000)) };
  }

  record(key: string): void {
    const recent = this.#recent(key);
    recent.push(this.#now());
    this.#hits.set(key, recent);
  }

  reset(key: string): void {
    this.#hits.delete(key);
  }
}
