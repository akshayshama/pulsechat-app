const Redis = require('ioredis');

let redis;
try {
  redis = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    retryStrategy: (times) => Math.min(times * 100, 3000),
  });
  redis.on('error', (err) => {
    if (err.code !== 'ECONNREFUSED' && err.code !== 'ENOTFOUND') {
      console.error('Redis presence error:', err.message);
    }
  });
} catch (err) {
  redis = null;
}

const ONLINE_PREFIX = 'online:';
const USER_ROOMS_PREFIX = 'user_rooms:';

const memoryStore = {
  online: new Map(),
  userRooms: new Map(),
};

const redisReady = () => redis && redis.status === 'ready';

const presenceHandler = (io, socket) => {
  const userId = socket.userId;

  const markOnline = async () => {
    if (redisReady()) {
      await redis.set(`${ONLINE_PREFIX}${userId}`, '1', 'EX', 300).catch(() => {});
    } else {
      memoryStore.online.set(userId, Date.now());
    }
  };

  const joinUserRooms = async () => {
    let rooms = [];
    if (redisReady()) {
      rooms = await redis.smembers(`${USER_ROOMS_PREFIX}${userId}`).catch(() => []);
    } else {
      rooms = memoryStore.userRooms.get(userId) || [];
    }
    rooms.forEach((roomId) => socket.join(roomId));
  };

  const broadcastPresence = async (status) => {
    let roomIds = [];
    if (redisReady()) {
      roomIds = await redis.smembers(`${USER_ROOMS_PREFIX}${userId}`).catch(() => []);
    } else {
      roomIds = memoryStore.userRooms.get(userId) || [];
    }
    roomIds.forEach((roomId) => {
      io.to(roomId).emit('user:presence', { userId, status });
    });
  };

  socket.on('presence:join-room', async (roomId) => {
    if (redisReady()) {
      await redis.sadd(`${USER_ROOMS_PREFIX}${userId}`, roomId).catch(() => {});
    } else {
      const rooms = memoryStore.userRooms.get(userId) || [];
      if (!rooms.includes(roomId)) {
        memoryStore.userRooms.set(userId, [...rooms, roomId]);
      }
    }
    socket.join(roomId);
    socket.to(roomId).emit('user:presence', { userId, status: 'online' });
  });

  socket.on('presence:leave-room', async (roomId) => {
    if (redisReady()) {
      await redis.srem(`${USER_ROOMS_PREFIX}${userId}`, roomId).catch(() => {});
    } else {
      const rooms = memoryStore.userRooms.get(userId) || [];
      memoryStore.userRooms.set(userId, rooms.filter((r) => r !== roomId));
    }
    socket.leave(roomId);
    socket.to(roomId).emit('user:presence', { userId, status: 'offline' });
  });

  socket.on('disconnect', async () => {
    if (redisReady()) {
      await redis.del(`${ONLINE_PREFIX}${userId}`).catch(() => {});
    } else {
      memoryStore.online.delete(userId);
    }
    await broadcastPresence('offline');
  });

  markOnline();
  joinUserRooms();
  broadcastPresence('online');
};

const isOnline = async (userId) => {
  if (redisReady()) {
    const result = await redis.get(`${ONLINE_PREFIX}${userId}`).catch(() => null);
    return !!result;
  }
  return memoryStore.online.has(userId);
};

module.exports = { presenceHandler, isOnline };
