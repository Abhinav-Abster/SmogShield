import { CACHE_CONFIG } from "@/config/constants";

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Bounded, type-safe in-memory TTL cache with LRU-style refresh on read
 * and automatic capacity eviction.
 */
export class MemoryCache<V = unknown> {
  private readonly store = new Map<string, CacheEntry<V>>();
  private readonly maxEntries: number;
  private readonly defaultTtlMs: number;

  constructor(
    maxEntries: number = CACHE_CONFIG.MAX_ENTRIES,
    defaultTtlMs: number = CACHE_CONFIG.DEFAULT_TTL_MS
  ) {
    this.maxEntries = Math.max(1, maxEntries);
    this.defaultTtlMs = Math.max(1, defaultTtlMs);
  }

  /**
   * Retrieves an item from cache if it exists and has not expired.
   */
  get<T extends V = V>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    // Refresh insertion order for LRU eviction
    this.store.delete(key);
    this.store.set(key, entry);

    return entry.value as T;
  }

  /**
   * Stores a value with an expiration TTL, pruning expired items
   * and evicting the oldest entry if the capacity bound is reached.
   */
  set<T extends V = V>(key: string, value: T, ttlMs: number = this.defaultTtlMs): void {
    this.prune();

    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }

    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  delete(key: string): boolean {
    return this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  size(): number {
    return this.store.size;
  }

  private prune(): void {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
      }
    }
  }
}

/**
 * Shared singleton instance across server route invocations.
 */
export const serverCache = new MemoryCache();
