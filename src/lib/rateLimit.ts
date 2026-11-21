/**
 * Default rate limit window: 15 minutes in milliseconds.
 */
export const DEFAULT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

/**
 * Default maximum requests allowed per window.
 */
export const DEFAULT_MAX_REQUESTS = 20;

interface ClientRecord {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * In-memory sliding window rate limiter.
 * Protects server endpoints against abuse and API quota exhaustion.
 */
export class RateLimiter {
  private clients = new Map<string, ClientRecord>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(
    maxRequests: number = DEFAULT_MAX_REQUESTS,
    windowMs: number = DEFAULT_RATE_LIMIT_WINDOW_MS
  ) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  /**
   * Checks whether a request from the given IP address is allowed.
   * 
   * @param ip - Client IP identifier.
   * @returns RateLimitResult with allowed boolean, remaining count, and retry delay.
   */
  check(ip: string): RateLimitResult {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    let record = this.clients.get(ip);
    if (!record) {
      record = { timestamps: [] };
      this.clients.set(ip, record);
    }

    // Keep only requests within the active rolling window
    record.timestamps = record.timestamps.filter((ts) => ts > windowStart);

    if (record.timestamps.length >= this.maxRequests) {
      const oldestInWindow = record.timestamps[0];
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldestInWindow + this.windowMs - now) / 1000)
      );
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    record.timestamps.push(now);
    return {
      allowed: true,
      remaining: this.maxRequests - record.timestamps.length,
      retryAfterSeconds: 0,
    };
  }

  /**
   * Resets rate limit records (useful for testing).
   */
  reset(): void {
    this.clients.clear();
  }
}

/**
 * Shared singleton rate limiter instance for API routes.
 */
export const globalRateLimiter = new RateLimiter();
