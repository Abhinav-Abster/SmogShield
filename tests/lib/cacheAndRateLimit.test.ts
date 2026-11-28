import { describe, it, expect, beforeEach, vi } from "vitest";
import { MemoryCache } from "@/lib/cache";
import { RateLimiter } from "@/lib/rateLimit";

describe("MemoryCache", () => {
  let cache: MemoryCache<unknown>;

  beforeEach(() => {
    cache = new MemoryCache(3, 1000);
  });

  it("stores and retrieves values within TTL", () => {
    cache.set("test-key", { foo: "bar" }, 1000);
    expect(cache.get("test-key")).toEqual({ foo: "bar" });
  });

  it("returns null after TTL expires", () => {
    vi.useFakeTimers();
    cache.set("expiring", "value", 500);

    vi.advanceTimersByTime(600);
    expect(cache.get("expiring")).toBeNull();
    vi.useRealTimers();
  });

  it("deletes entries explicitly", () => {
    cache.set("key", "val");
    cache.delete("key");
    expect(cache.get("key")).toBeNull();
  });

  it("enforces maxEntries bound by evicting least recently used entry", () => {
    cache.set("k1", "v1");
    cache.set("k2", "v2");
    cache.set("k3", "v3");
    // Access k1 so k2 becomes least recently used
    expect(cache.get("k1")).toBe("v1");

    cache.set("k4", "v4");
    expect(cache.size()).toBe(3);
    expect(cache.get("k2")).toBeNull();
    expect(cache.get("k1")).toBe("v1");
    expect(cache.get("k3")).toBe("v3");
    expect(cache.get("k4")).toBe("v4");
  });
});

describe("RateLimiter", () => {
  it("allows requests within maximum limit", () => {
    const limiter = new RateLimiter(3, 60000);
    const ip = "192.168.1.1";

    expect(limiter.check(ip).allowed).toBe(true);
    expect(limiter.check(ip).allowed).toBe(true);
    expect(limiter.check(ip).allowed).toBe(true);
    const fourth = limiter.check(ip);
    expect(fourth.allowed).toBe(false);
    expect(fourth.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("tracks different IPs separately", () => {
    const limiter = new RateLimiter(1, 60000);
    expect(limiter.check("ip-1").allowed).toBe(true);
    expect(limiter.check("ip-1").allowed).toBe(false);
    expect(limiter.check("ip-2").allowed).toBe(true);
  });

  it("evicts inactive clients after window expires and enforces maxClients", () => {
    vi.useFakeTimers();
    const limiter = new RateLimiter(2, 1000, 2);

    limiter.check("ip-a");
    limiter.check("ip-b");
    expect(limiter.size()).toBe(2);

    // Advance past window so ip-a and ip-b are evicted on next check
    vi.advanceTimersByTime(1500);
    limiter.check("ip-c");
    expect(limiter.size()).toBe(1);

    // Add 2 more active clients in same window to test maxClients = 2 bound
    limiter.check("ip-d");
    limiter.check("ip-e");
    expect(limiter.size()).toBe(2);

    vi.useRealTimers();
  });
});
