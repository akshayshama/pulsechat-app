const https = require('https');
const data = '{"envVars":[{"key":"TEST","value":"hello"}]}';
console.log('Sending:', data);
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
