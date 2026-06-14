// extension/src/utils/cache.ts
import * as crypto from "crypto";

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export class ClientCache {
  private store = new Map<string, CacheEntry<unknown>>();
  private defaultTtl: number;

  constructor(defaultTtlMs: number = 60 * 60 * 1000) {
    this.defaultTtl = defaultTtlMs;
  }

  private makeKey(prefix: string, code: string, extra: string = ""): string {
    const raw = `${prefix}:${code}:${extra}`;
    return crypto.createHash("sha256").update(raw).digest("hex");
  }

  get<T>(prefix: string, code: string, extra: string = ""): T | null {
    const key = this.makeKey(prefix, code, extra);
    const entry = this.store.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.store.delete(key);
      return null;
    }
    return entry.data;
  }

  set<T>(prefix: string, code: string, data: T, extra: string = "", ttlMs?: number): void {
    const key = this.makeKey(prefix, code, extra);
    this.store.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMs ?? this.defaultTtl,
    });
  }

  clear(): void {
    this.store.clear();
  }

  get size(): number {
    return this.store.size;
  }
}

export const globalCache = new ClientCache();
