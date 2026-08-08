const Redis = require('ioredis');

/**
 * Presence cache for online-user tracking.
 * Uses Redis when REDIS_URL is available, otherwise falls back to an
 * in-memory Map so the app still runs in single-instance mode.
 */

const ONLINE_PREFIX = 'pulsechat:online:';
const ONLINE_TTL = 300; // seconds

let redis = null;
if (process.env.REDIS_URL) {
  redis = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    retryStrategy: (times) => Math.min(times * 100, 3000),
    lazyConnect: true,
  });
  redis.on('error', (err) => {
    if (!['ECONNREFUSED', 'ENOTFOUND'].includes(err.code)) {
      console.error('Redis error:', err.message);
    }
  });
  redis.connect().catch(() => {
    console.warn('Redis unavailable — falling back to in-memory presence');
    redis = null;
  });
}

const memory = new Map();

const ready = () => redis && redis.status === 'ready';

const setOnline = async (userId) => {
  const key = `${ONLINE_PREFIX}${userId}`;
  if (ready()) return redis.set(key, '1', 'EX', ONLINE_TTL).catch(() => {});
  memory.set(userId, Date.now());
};

const refreshOnline = setOnline;

const isOnline = async (userId) => {
  if (ready()) return Boolean(await redis.get(`${ONLINE_PREFIX}${userId}`).catch(() => null));
  return memory.has(userId);
};

const removeOnline = async (userId) => {
  if (ready()) return redis.del(`${ONLINE_PREFIX}${userId}`).catch(() => {});
  memory.delete(userId);
};

const getOnlineSet = async () => {
  if (ready()) return redis.keys(`${ONLINE_PREFIX}*`).catch(() => []);
  return [...memory.keys()];
};

module.exports = { setOnline, refreshOnline, isOnline, removeOnline, getOnlineSet };
