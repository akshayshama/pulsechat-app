const https = require('https');

const data = JSON.stringify({
  envVars: [
    { key: 'TEST_VAR', value: 'test123' },
  ],
});

const options = {
  hostname: 'api.render.com',
  port: 443,
  path: '/v1/services/srv-d9e54pbtqb8s739qdtq0/env-vars',
  method: 'POST',
  headers: {
    'Authorization': 'Bearer rnd_ABu2AKetKU4yEl30z3KzZHHX8TCU',
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data),
  },
};

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => (body += chunk));
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', body);
  });
});

req.on('error', (e) => console.error('Error:', e));
req.write(data);
req.end();
