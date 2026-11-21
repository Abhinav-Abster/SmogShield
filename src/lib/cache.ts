/**
 * Default cache duration: 30 minutes in milliseconds.
 */
export const DEFAULT_CACHE_TTL_MS = 30 * 60 * 1000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Lightweight, in-memory TTL cache for server-side API responses.
 * Avoids redundant external calls to Open-Meteo geocoding and air quality endpoints.
 */
export class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>();

  /**
   * Retrieves an item from cache if it exists and has not expired.
   * 
   * @param key - Cache lookup key.
   * @returns Cached value or null if expired or missing.
   */
  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Stores a value with an expiration TTL.
   * 
   * @param key - Cache key identifier.
   * @param value - Value to cache.
   * @param ttlMs - Time-to-live in milliseconds (defaults to 30 mins).
   */
  set<T>(key: string, value: T, ttlMs: number = DEFAULT_CACHE_TTL_MS): void {
    this.prune();
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  /**
   * Deletes a specific entry by key.
   */
  delete(key: string): boolean {
    return this.store.delete(key);
  }

  /**
   * Clears all items in the cache.
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Returns current count of active entries.
   */
  size(): number {
    return this.store.size;
  }

  /**
   * Removes expired keys to keep memory usage minimal.
   */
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
