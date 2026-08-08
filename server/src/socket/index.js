const { verifyToken, COOKIE_NAME } = require('../lib/generateToken');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const { setOnline, removeOnline, isOnline } = require('../lib/cache');
const { registerSocketHandlers } = require('./handlers');

const REFRESH_INTERVAL_MS = 60 * 1000;

// Per-instance socket tracking so a user is only marked offline when ALL
// their sockets disconnect (e.g. closing the last tab).
const socketsByUser = new Map();

const parseCookie = (cookieHeader = '') => {
  return Object.fromEntries(
    cookieHeader
      .split(';')
      .map((c) => c.trim())
      .filter(Boolean)
      .map((c) => {
        const idx = c.indexOf('=');
        return [c.slice(0, idx).trim(), c.slice(idx + 1).trim()];
      })
  );
};

const getUserConversationIds = async (userId) => {
  const conversations = await Conversation.find({ participants: userId }).select('_id');
  return conversations.map((c) => c._id.toString());
};

const getConversationPartnerIds = async (userId) => {
  const conversations = await Conversation.find({ participants: userId }).select('participants');
  const partnerIds = new Set();
  conversations.forEach((c) => {
    c.participants.forEach((p) => {
      if (p.toString() !== userId.toString()) partnerIds.add(p.toString());
    });
  });
  return [...partnerIds];
};

const setupSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookie(socket.handshake.headers.cookie);
      const token =
        socket.handshake.auth?.token || socket.handshake.query?.token || cookies[COOKIE_NAME];

      if (!token) return next(new Error('Authentication required'));

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('User not found'));

      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.userId;
    const user = socket.user;

    // Personal room + all conversation rooms
    socket.join(`user:${userId}`);
    const conversationIds = await getUserConversationIds(userId);
    conversationIds.forEach((roomId) => socket.join(roomId));

    // Track socket per user
    const set = socketsByUser.get(userId) || new Set();
    set.add(socket.id);
    socketsByUser.set(userId, set);

    // Presence: refresh online key periodically so it never expires while connected
    const refreshTimer = setInterval(() => setOnline(userId), REFRESH_INTERVAL_MS);
    await setOnline(userId);

    console.log(`User connected: ${user.displayName || user.username} (${socket.id})`);

    // Tell existing conversation partners this user is online
    const partnerIds = await getConversationPartnerIds(userId);
    partnerIds.forEach((pid) => {
      io.to(`user:${pid}`).emit('presence:update', { userId, online: true });
    });

    // Send the connecting user the online status of their partners
    const onlinePartnerIds = (
      await Promise.all(partnerIds.map(async (pid) => (await isOnline(pid)) && pid))
    ).filter(Boolean);
    socket.emit('presence:init', { onlineIds: onlinePartnerIds });

    registerSocketHandlers(io, socket);

    socket.on('disconnect', async () => {
      clearInterval(refreshTimer);
      set.delete(socket.id);
      if (set.size === 0) {
        socketsByUser.delete(userId);
        await removeOnline(userId);
        partnerIds.forEach((pid) => {
          io.to(`user:${pid}`).emit('presence:update', { userId, online: false });
        });
      }
      console.log(`User disconnected: ${user.displayName || user.username} (${socket.id})`);
    });
  });
};

module.exports = setupSocket;
