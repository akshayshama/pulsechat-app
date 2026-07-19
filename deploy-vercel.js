const https = require('https');

// First get the project ID
function get(url) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: 'api.vercel.com', port: 443, path: url,
      method: 'GET',
      headers: { 'Authorization': 'Bearer vcp_2w530lff5yGVg2TzO1GWTuBBNXWn7xgaoHr1TUCZPOguI9x1tp1v1EMM' },
    };
    const req = https.request(opts, (res) => {
      let b = ''; res.on('data', c => b += c);
      res.on('end', () => resolve(JSON.parse(b)));
    });
    req.on('error', reject); req.end();
  });
}

function post(url, data) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const opts = {
      hostname: 'api.vercel.com', port: 443, path: url,
      method: 'POST',
      headers: {
        'Authorization': 'Bearer vcp_2w530lff5yGVg2TzO1GWTuBBNXWn7xgaoHr1TUCZPOguI9x1tp1v1EMM',
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    };
    const req = https.request(opts, (res) => {
      let b = ''; res.on('data', c => b += c);
      res.on('end', () => resolve({ status: res.statusCode, body: b ? JSON.parse(b) : {} }));
    });
    req.on('error', reject); req.write(body); req.end();
  });
}

async function main() {
  // Get projects to find frontend project ID
  const projects = await get('/v9/projects?teamId=team_OpBbDsGvPOOgtBRBgkgeclag');
  const project = projects.projects.find(p => p.name === 'frontend');
  console.log('Project ID:', project?.id);

  // Add VITE_API_URL
  const r1 = await post(`/v10/projects/${project.id}/env?teamId=team_OpBbDsGvPOOgtBRBgkgeclag`, {
    key: 'VITE_API_URL',
    value: 'https://pulsechat-api-pfqf.onrender.com/api',
    type: 'encrypted',
    target: ['production'],
  });
  console.log('Set VITE_API_URL:', r1.status);

  // Add VITE_SOCKET_URL
  const r2 = await post(`/v10/projects/${project.id}/env?teamId=team_OpBbDsGvPOOgtBRBgkgeclag`, {
    key: 'VITE_SOCKET_URL',
    value: 'https://pulsechat-api-pfqf.onrender.com',
    type: 'encrypted',
    target: ['production'],
  });
  console.log('Set VITE_SOCKET_URL:', r2.status);

  // Trigger a new deployment
  const r3 = await post(`/v13/deployments?teamId=team_OpBbDsGvPOOgtBRBgkgeclag&forceNew=1`, {
    name: 'frontend',
    project: project.id,
    target: 'production',
    deploymentId: project.id,
    gitSource: {
      type: 'github',
      repoId: project.id,
      ref: 'main',
    },
  });
  console.log('Deploy status:', r3.status);
  console.log('Deploy URL:', r3.body?.url || r3.body);
}

main().catch(console.error);
