import { RATE_LIMIT_CONFIG } from "@/config/constants";

export const DEFAULT_RATE_LIMIT_WINDOW_MS = RATE_LIMIT_CONFIG.DEFAULT_WINDOW_MS;
export const DEFAULT_MAX_REQUESTS = RATE_LIMIT_CONFIG.DEFAULT_MAX_REQUESTS;

interface ClientRecord {
  timestamps: number[];
  lastSeenAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Bounded, in-memory sliding window rate limiter with inactive-client eviction.
 */
export class RateLimiter {
  private readonly clients = new Map<string, ClientRecord>();
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly maxClients: number;

  constructor(
    maxRequests: number = RATE_LIMIT_CONFIG.DEFAULT_MAX_REQUESTS,
    windowMs: number = RATE_LIMIT_CONFIG.DEFAULT_WINDOW_MS,
    maxClients: number = RATE_LIMIT_CONFIG.MAX_CLIENTS
  ) {
    this.maxRequests = Math.max(1, maxRequests);
    this.windowMs = Math.max(1, windowMs);
    this.maxClients = Math.max(1, maxClients);
  }

  /**
   * Checks whether a request from the given IP address is allowed.
   */
  check(ip: string): RateLimitResult {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    this.evictInactive(windowStart);

    let record = this.clients.get(ip);
    if (!record) {
      if (this.clients.size >= this.maxClients) {
        const oldestIp = this.clients.keys().next().value;
        if (oldestIp !== undefined) {
          this.clients.delete(oldestIp);
        }
      }
      record = { timestamps: [], lastSeenAt: now };
      this.clients.set(ip, record);
    } else {
      // Refresh LRU position
      this.clients.delete(ip);
      this.clients.set(ip, record);
    }

    record.timestamps = record.timestamps.filter((ts) => ts > windowStart);
    record.lastSeenAt = now;

    if (record.timestamps.length >= this.maxRequests) {
      const oldestInWindow = record.timestamps[0] ?? now;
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

  size(): number {
    return this.clients.size;
  }

  reset(): void {
    this.clients.clear();
  }

  private evictInactive(windowStart: number): void {
    for (const [ip, record] of this.clients.entries()) {
      if (record.lastSeenAt <= windowStart) {
        this.clients.delete(ip);
      }
    }
  }
}

export const globalRateLimiter = new RateLimiter();
