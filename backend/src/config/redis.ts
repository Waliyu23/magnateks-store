type RedisSetOptions = {
  EX?: number;
  PX?: number;
};

type CacheRecord = {
  value: string;
  expiresAt?: number;
};

export interface RedisLikeClient {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string, options?: RedisSetOptions) => Promise<'OK'>;
  del: (...keys: string[]) => Promise<number>;
  ping: () => Promise<'PONG'>;
  quit: () => Promise<'OK'>;
}

class InMemoryRedisClient implements RedisLikeClient {
  private readonly store = new Map<string, CacheRecord>();

  private isExpired(record: CacheRecord): boolean {
    return Boolean(record.expiresAt && Date.now() > record.expiresAt);
  }

  private getExpiry(options?: RedisSetOptions): number | undefined {
    if (!options) return undefined;
    if (typeof options.PX === 'number') return Date.now() + options.PX;
    if (typeof options.EX === 'number') return Date.now() + options.EX * 1000;
    return undefined;
  }

  async get(key: string): Promise<string | null> {
    const record = this.store.get(key);
    if (!record) return null;

    if (this.isExpired(record)) {
      this.store.delete(key);
      return null;
    }

    return record.value;
  }

  async set(key: string, value: string, options?: RedisSetOptions): Promise<'OK'> {
    this.store.set(key, {
      value,
      expiresAt: this.getExpiry(options),
    });
    return 'OK';
  }

  async del(...keys: string[]): Promise<number> {
    let deletedCount = 0;
    keys.forEach((key) => {
      if (this.store.delete(key)) {
        deletedCount += 1;
      }
    });
    return deletedCount;
  }

  async ping(): Promise<'PONG'> {
    return 'PONG';
  }

  async quit(): Promise<'OK'> {
    this.store.clear();
    return 'OK';
  }
}

const redisClient = new InMemoryRedisClient();

export function getRedisClient(): RedisLikeClient {
  return redisClient;
}

export async function getCache<T>(key: string): Promise<T | null> {
  const value = await redisClient.get(key);
  if (!value) return null;

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export async function setCache<T>(
  key: string,
  value: T,
  options?: RedisSetOptions
): Promise<void> {
  await redisClient.set(key, JSON.stringify(value), options);
}

export async function deleteCache(...keys: string[]): Promise<number> {
  return redisClient.del(...keys);
}
