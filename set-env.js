const https = require('https');

const data = JSON.stringify([
  { key: 'MONGODB_URI', value: 'mongodb+srv://akshayhonnappa04_db_user:3B65o1vb7C5yobP1@pulsechat.sbine1d.mongodb.net/pulsechat?appName=PulseChat' },
  { key: 'JWT_SECRET', value: 'pulsechat-jwt-secret-prod-2026' },
  { key: 'JWT_EXPIRES_IN', value: '7d' },
  { key: 'CLIENT_URL', value: 'https://frontend-qzkpghoqx-akshayshamas-projects.vercel.app' },
  { key: 'NODE_ENV', value: 'production' },
]);

const opts = {
  hostname: 'api.render.com', port: 443,
  path: '/v1/services/srv-d9e54pbtqb8s739qdtq0/env-vars',
  method: 'PUT',
  headers: {
    'Authorization': 'Bearer rnd_ABu2AKetKU4yEl30z3KzZHHX8TCU',
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data),
  },
};

const req = https.request(opts, (res) => {
  let b = ''; res.on('data', c => b += c);
  res.on('end', () => { console.log('Status:', res.statusCode); console.log('Response:', b); });
});
req.on('error', e => console.error(e));
req.write(data);
req.end();
