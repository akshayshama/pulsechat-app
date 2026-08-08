import { io } from 'socket.io-client';

const PROXY = 'http://localhost:5173';
let passed = 0;
let failed = 0;

const ok = (name) => { passed++; console.log(`  ✔ ${name}`); };
const bad = (name, err) => { failed++; console.log(`  ✘ ${name}${err ? ` — ${err}` : ''}`); };

const login = async (email, password) => {
  const res = await fetch(`${PROXY}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`login failed ${email}: ${res.status}`);
  const data = await res.json();
  const setCookie = res.headers.get('set-cookie') || '';
  const match = setCookie.match(/pulsechat_token=([^;]+)/);
  if (!match) throw new Error('no cookie returned');
  return { user: data.user, cookie: `pulsechat_token=${match[1]}` };
};

const connect = (cookie) =>
  new Promise((resolve, reject) => {
    const s = io(PROXY, {
      extraHeaders: { Cookie: cookie },
      reconnection: false,
      timeout: 8000,
    });
    const timer = setTimeout(() => reject(new Error('connect timeout')), 8000);
    s.on('connect', () => { clearTimeout(timer); resolve(s); });
    s.on('connect_error', (e) => { clearTimeout(timer); reject(e); });
  });

const waitFor = (socket, event, timeout = 5000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout waiting for ${event}`)), timeout);
    socket.once(event, (payload) => { clearTimeout(timer); resolve(payload); });
  });

const waitEmit = (socket, event, payload, timeout = 5000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout on ack ${event}`)), timeout);
    socket.emit(event, payload, (res) => { clearTimeout(timer); resolve(res); });
  });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const run = async () => {
  console.log('1. Login (through Vite proxy → Express, httpOnly cookie)');
  const alice = await login('alice@example.com', 'password123');
  const bob = await login('bob@example.com', 'password123');
  ok('alice logged in, cookie set');
  ok('bob logged in, cookie set');

  console.log('2. Fetch alice’s conversations (auth via cookie)');
  const convRes = await fetch(`${PROXY}/api/conversations`, {
    headers: { Cookie: alice.cookie },
  });
  const convData = await convRes.json();
  const conv = convData.conversations.find((c) => c.otherUser.username === 'bob');
  if (!conv) throw new Error('alice-bob conversation not found');
  ok(`found conversation with bob (${conv._id})`);

  console.log('3. Connect sockets with cookie auth');
  const aliceSocket = await connect(alice.cookie);
  ok('alice socket connected (httpOnly cookie accepted)');
  const presenceInit = await waitFor(aliceSocket, 'presence:init');
  ok(`alice received presence:init (${presenceInit.onlineIds.length} online partners)`);

  const bobSocket = await connect(bob.cookie);
  ok('bob socket connected');

  console.log('4. Presence broadcast (bob online → alice sees it)');
  const presenceUpdate = await waitFor(aliceSocket, 'presence:update');
  if (presenceUpdate.userId === bob.user._id && presenceUpdate.online === true) {
    ok('alice received presence:update bob online');
  } else {
    bad('presence:update payload', JSON.stringify(presenceUpdate));
  }

  console.log('5. Real-time message (bob sends → alice receives live)');
  const aliceMsgPromise = waitFor(aliceSocket, 'message:new');
  const ack = await waitEmit(bobSocket, 'message:send', {
    conversationId: conv._id,
    content: 'E2E hello from bob 👋',
  });
  if (!ack.success) throw new Error('send failed: ' + ack.error);
  ok('bob ack: message persisted');
  const incoming = await aliceMsgPromise;
  if (incoming.conversation === conv._id && incoming.content.includes('E2E hello')) {
    ok('alice received message:new in real time');
  } else {
    bad('message:new payload', JSON.stringify(incoming));
  }

  console.log('6. Read receipts (alice marks read → bob sees read)');
  const bobReadPromise = waitFor(bobSocket, 'message:read');
  aliceSocket.emit('message:read', {
    conversationId: conv._id,
    messageIds: [incoming._id],
  });
  const readPayload = await bobReadPromise;
  if (readPayload.messageIds.includes(incoming._id) && readPayload.status === 'read') {
    ok('bob received message:read');
  } else {
    bad('message:read payload', JSON.stringify(readPayload));
  }

  console.log('7. Typing indicator (bob typing → alice sees it)');
  const typingPromise = waitFor(aliceSocket, 'typing:indicator');
  bobSocket.emit('typing:start', { conversationId: conv._id });
  const typing = await typingPromise;
  if (typing.conversationId === conv._id && typing.isTyping === true) {
    ok('alice received typing:indicator');
  } else {
    bad('typing:indicator payload', JSON.stringify(typing));
  }

  console.log('8. Presence on disconnect (bob leaves → alice sees offline)');
  const aliceOfflinePromise = waitFor(aliceSocket, 'presence:update');
  bobSocket.disconnect();
  const offline = await aliceOfflinePromise;
  if (offline.userId === bob.user._id && offline.online === false) {
    ok('alice received presence:update bob offline');
  } else {
    bad('offline payload', JSON.stringify(offline));
  }

  await sleep(300);
  aliceSocket.disconnect();
  console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
};

run().catch((err) => {
  console.error('\nE2E FAILED:', err.message);
  process.exit(1);
});
