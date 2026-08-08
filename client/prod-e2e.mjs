import { io } from "socket.io-client";

const API = "https://pulsechat-api-pfqf.onrender.com/api";
const SOCKET = "https://pulsechat-api-pfqf.onrender.com";
const COOKIE = "pulsechat_token";

const stamp = Date.now().toString(36);
const digits = String(Date.now()).slice(-6);
const userA = { username: `proda_${stamp}`, email: `proda_${stamp}@test.dev`, password: "prodtest123", phoneNumber: `+1 555 9${digits}` };
const userB = { username: `prodb_${stamp}`, email: `prodb_${stamp}@test.dev`, password: "prodtest123", phoneNumber: `+1 555 8${digits}` };

let passed = 0, failed = 0;
const check = (label, cond, extra = "") => {
  if (cond) { passed++; console.log(`  PASS ${label}`); }
  else { failed++; console.log(`  FAIL ${label} ${extra}`); }
};

const extractCookie = (res) => {
  const setCookie = res.headers.get("set-cookie") || "";
  const m = setCookie.match(new RegExp(`${COOKIE}=([^;]+)`));
  return m ? `${COOKIE}=${m[1]}` : "";
};

async function signup(u) {
  const res = await fetch(`${API}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(u),
  });
  const body = await res.json();
  return { ok: res.ok, status: res.status, body, cookie: extractCookie(res) };
}

async function login(u) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: u.email, password: u.password }),
  });
  const body = await res.json();
  return { ok: res.ok, status: res.status, body, cookie: extractCookie(res) };
}

const jsonFetch = (url, opts = {}) =>
  fetch(url, opts).then(async (r) => ({ status: r.status, body: await r.json() }));

function connect(cookie) {
  return new Promise((resolve, reject) => {
    const s = io(SOCKET, {
      extraHeaders: { Cookie: cookie },
      transports: ["websocket"],
      reconnectionAttempts: 0,
      timeout: 15000,
    });
    const t = setTimeout(() => reject(new Error("connect timeout")), 15000);
    s.on("connect", () => { clearTimeout(t); resolve(s); });
    s.on("connect_error", (e) => { clearTimeout(t); reject(e); });
  });
}

function connectWithEvent(cookie, event) {
  return new Promise((resolve, reject) => {
    const s = io(SOCKET, {
      extraHeaders: { Cookie: cookie },
      transports: ["websocket"],
      reconnectionAttempts: 0,
      timeout: 15000,
    });
    const payloadPromise = new Promise((res) => s.once(event, res));
    const t = setTimeout(() => reject(new Error("connect timeout")), 15000);
    s.on("connect", () => { clearTimeout(t); resolve({ socket: s, event: payloadPromise }); });
    s.on("connect_error", (e) => { clearTimeout(t); reject(e); });
  });
}

const waitEvent = (sock, event, ms = 15000) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`timeout waiting ${event}`)), ms);
    sock.once(event, (d) => { clearTimeout(t); resolve(d); });
  });

const waitAck = (sock, event, payload, ms = 15000) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`timeout on ack ${event}`)), ms);
    sock.emit(event, payload, (res) => { clearTimeout(t); resolve(res); });
  });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  console.log("== production e2e ==");

  console.log("1. Signup (username/email/phone/password)");
  const a = await signup(userA);
  check("signup A", a.ok && !!a.body.user?.phoneNumber, `status=${a.status} ${JSON.stringify(a.body)}`);
  const b = await signup(userB);
  check("signup B", b.ok && !!b.body.user?.phoneNumber, `status=${b.status} ${JSON.stringify(b.body)}`);

  const dup = await signup(userA);
  check("duplicate signup 409", dup.status === 409, `got ${dup.status}`);

  const bad = await signup({ username: "x", email: "x@y.z", password: "abc", phoneNumber: "not-a-phone" });
  check("invalid phone 400", bad.status === 400, `got ${bad.status}`);

  const aTok = await login(userA);
  check("login A ok", aTok.ok && !!aTok.cookie);
  const bTok = await login(userB);
  check("login B ok", bTok.ok && !!bTok.cookie);

  console.log("2. Search users by phone number");
  const search = await jsonFetch(`${API}/users?search=${encodeURIComponent(userB.phoneNumber.slice(-5))}`, {
    headers: { Cookie: aTok.cookie },
  });
  const foundB = search.body.users?.find((u) => u.username === userB.username);
  check("search finds B by phone", !!foundB && foundB.phoneNumber === userB.phoneNumber, JSON.stringify(search.body));

  console.log("3. Create conversation");
  const convoRes = await jsonFetch(`${API}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: aTok.cookie },
    body: JSON.stringify({ participantId: b.body.user._id }),
  });
  const convoId = convoRes.body.conversation?._id;
  check("create conversation", !!convoId, JSON.stringify(convoRes.body).slice(0, 200));
  const otherUser = convoRes.body.conversation?.otherUser;
  check("conversation summary has other user", otherUser?.username === userB.username);

  const list = await jsonFetch(`${API}/conversations`, { headers: { Cookie: aTok.cookie } });
  check("conversation listed", list.body.conversations?.some((c) => c._id === convoId));

  console.log("4. Socket auth via httpOnly cookie");
  const aConn = await connectWithEvent(aTok.cookie, "presence:init");
  const sa = aConn.socket;
  check("A socket connected", sa.connected);
  const aPresenceInit = await aConn.event;
  check("A got presence:init", Array.isArray(aPresenceInit.onlineIds));

  const aSeesBOnline = waitEvent(sa, "presence:update");
  const bConn = await connectWithEvent(bTok.cookie, "presence:init");
  const sb = bConn.socket;
  check("B socket connected", sb.connected);
  const bPresenceInit = await bConn.event;
  check("B got presence:init (A online)", bPresenceInit.onlineIds?.includes(a.body.user._id), JSON.stringify(bPresenceInit));

  const bOnline = await aSeesBOnline;
  check("A got presence:update (B online)", bOnline.userId === b.body.user._id && bOnline.online === true, JSON.stringify(bOnline));

  console.log("5. Real-time message");
  const msgPromise = waitEvent(sb, "message:new");
  const ack = await waitAck(sa, "message:send", { conversationId: convoId, content: `hello from prod ${stamp}` });
  check("send acked", ack.success === true, JSON.stringify(ack));
  const received = await msgPromise;
  check("B received message:new", received.conversation === convoId && received.content?.includes(stamp), JSON.stringify(received)?.slice(0, 200));

  console.log("6. Read receipt");
  const readPromise = waitEvent(sa, "message:read");
  sb.emit("message:read", { conversationId: convoId, messageIds: [received._id] });
  const readPayload = await readPromise;
  check("A got message:read", readPayload.messageIds?.includes(received._id) && readPayload.status === "read", JSON.stringify(readPayload));

  console.log("7. Typing indicator");
  const typingPromise = waitEvent(sa, "typing:indicator");
  sb.emit("typing:start", { conversationId: convoId });
  const typing = await typingPromise;
  check("A got typing:indicator", typing.conversationId === convoId && typing.isTyping === true, JSON.stringify(typing));

  console.log("8. Conversation summary update in sidebar");
  const convUpdatePromise = waitEvent(sa, "conversation:update");
  await waitAck(sb, "message:send", { conversationId: convoId, content: `second msg ${stamp}` });
  const convUpdate = await convUpdatePromise;
  check("A got conversation:update", convUpdate._id === convoId && convUpdate.lastMessage?.text?.includes(stamp), JSON.stringify(convUpdate).slice(0, 250));

  console.log("9. Presence offline on disconnect");
  const offlinePromise = waitEvent(sa, "presence:update");
  sb.disconnect();
  const offline = await offlinePromise;
  check("A got presence:update (B offline)", offline.userId === b.body.user._id && offline.online === false, JSON.stringify(offline));

  sa.disconnect();
  await sleep(200);

  console.log("10. Messages persisted (GET history)");
  const hist = await jsonFetch(`${API}/conversations/${convoId}/messages?limit=10`, { headers: { Cookie: aTok.cookie } });
  const texts = hist.body.messages?.map((m) => m.content).join("|") || "";
  check("history has both messages", hist.body.messages?.length >= 2 && texts.includes(stamp), JSON.stringify(hist.body).slice(0, 200));

  console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
