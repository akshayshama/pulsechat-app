const Redis = require('ioredis');

let pubClient, subClient;

try {
  pubClient = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    retryStrategy: (times) => Math.min(times * 100, 3000),
  });
  subClient = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    retryStrategy: (times) => Math.min(times * 100, 3000),
  });

  pubClient.on('connect', () => console.log('Redis pub connected'));
  subClient.on('connect', () => console.log('Redis sub connected'));

  pubClient.on('error', (err) => {
    if (err.code !== 'ECONNREFUSED' && err.code !== 'ENOTFOUND') {
      console.error('Redis pub error:', err.message);
    }
  });
  subClient.on('error', (err) => {
    if (err.code !== 'ECONNREFUSED' && err.code !== 'ENOTFOUND') {
      console.error('Redis sub error:', err.message);
    }
  });
} catch (err) {
  console.warn('Redis init failed, running without Redis adapter');
  pubClient = null;
  subClient = null;
}

module.exports = { pubClient, subClient };
