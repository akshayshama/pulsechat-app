const https = require('https');

function api(path, method, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: 'api.vercel.com', port: 443,
      path: path.includes('?') ? path + '&teamId=team_OpBbDsGvPOOgtBRBgkgeclag' : path + '?teamId=team_OpBbDsGvPOOgtBRBgkgeclag',
      method,
      headers: { 'Authorization': 'Bearer vcp_2w530lff5yGVg2TzO1GWTuBBNXWn7xgaoHr1TUCZPOguI9x1tp1v1EMM' },
    };
    if (data) { opts.headers['Content-Type'] = 'application/json'; opts.headers['Content-Length'] = Buffer.byteLength(data); }
    const req = https.request(opts, (res) => {
      let b = ''; res.on('data', c => b += c);
      res.on('end', () => resolve({ status: res.statusCode, body: b ? JSON.parse(b) : {} }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  // 1. Create project
  const project = await api('/v9/projects', 'POST', {
    name: 'pulsechat',
    framework: 'vite',
    rootDirectory: 'frontend',
    gitRepository: {
      type: 'github',
      repo: 'akshayshama/pulsechat-app',
    },
    environmentVariables: [
      { key: 'VITE_API_URL', value: 'https://pulsechat-api-pfqf.onrender.com/api', target: ['production'] },
      { key: 'VITE_SOCKET_URL', value: 'https://pulsechat-api-pfqf.onrender.com', target: ['production'] },
    ],
  });
  console.log('Project:', project.status, project.body?.name || project.body?.error?.message);

  // 2. Trigger production deploy
  const deploy = await api('/v13/deployments', 'POST', {
    name: 'pulsechat',
    project: project.body?.id || 'prj_placeholder',
    target: 'production',
    gitSource: {
      type: 'github',
      ref: 'main',
      repoId: 'akshayshama/pulsechat-app',
    },
  });
  console.log('Deploy:', deploy.status, deploy.body?.url || deploy.body?.error?.message);
}

main().catch(console.error);
