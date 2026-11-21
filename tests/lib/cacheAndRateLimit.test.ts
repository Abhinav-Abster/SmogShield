import { describe, it, expect, beforeEach, vi } from "vitest";
import { MemoryCache } from "@/lib/cache";
import { RateLimiter } from "@/lib/rateLimit";

describe("MemoryCache", () => {
  let cache: MemoryCache;

  beforeEach(() => {
    cache = new MemoryCache();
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
});

describe("RateLimiter", () => {
  it("allows requests within maximum limit", () => {
    const limiter = new RateLimiter(3, 60000);
    const ip = "192.168.1.1";

    expect(limiter.check(ip).allowed).toBe(true);
    expect(limiter.check(ip).allowed).toBe(true);
    expect(limiter.check(ip).allowed).toBe(true);
    // 4th request exceeds max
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
});
