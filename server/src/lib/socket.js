const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const Redis = require('ioredis');

/**
 * Creates the Socket.io server. When REDIS_URL is set AND reachable, a Redis
 * pub/sub adapter is attached for horizontal scaling. Otherwise the server
 * runs in single-instance mode using in-memory socket rooms.
 */
const createSocketServer = (httpServer, allowedOrigins) => {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  if (process.env.REDIS_URL) {
    const client = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: null,
      retryStrategy: (times) => Math.min(times * 100, 3000),
      lazyConnect: true,
    });
    client.on('error', () => {
      /* connection refused — handled by the connect() catch below */
    });

    client
      .connect()
      .then(() => {
        const sub = client.duplicate();
        sub.on('error', () => {});
        io.adapter(createAdapter(client, sub));
        console.log('Socket.io Redis adapter enabled');
      })
      .catch(() => {
        console.log('Redis adapter unavailable — running in single-instance mode');
      });
  } else {
    console.log('Running without Redis adapter (single-instance mode)');
  }

  return io;
};

module.exports = createSocketServer;
