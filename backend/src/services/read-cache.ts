// Cache ngắn hạn cho các endpoint công khai chỉ đọc. Mọi route admin ghi đều
// gọi invalidateReadCache() để trả dữ liệu mới ngay lập tức; TTL chỉ là lớp
// an toàn nếu có nguồn ghi ngoài API.

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const entries = new Map<string, CacheEntry<unknown>>();
const pending = new Map<string, Promise<unknown>>();
let generation = 0;

export async function cached<T>(
  key: string,
  ttlMs: number,
  load: () => Promise<T>,
): Promise<T> {
  const cacheGeneration = generation;
  const hit = entries.get(key) as CacheEntry<T> | undefined;
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value;
  }

  // Tránh gọi DB nhiều lần khi có nhiều request cùng phía sau một key.
  const inFlight = pending.get(key) as Promise<T> | undefined;
  if (inFlight) {
    return inFlight;
  }

  const promise = load()
    .then((value) => {
      if (generation === cacheGeneration) {
        entries.set(key, { value, expiresAt: Date.now() + ttlMs });
      }
      return value;
    })
    .finally(() => {
      pending.delete(key);
    });
  pending.set(key, promise);
  return promise;
}

export function invalidateReadCache(): void {
  generation += 1;
  entries.clear();
  pending.clear();
}
