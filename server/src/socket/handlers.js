const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { sendMessage } = require('../controllers/messageController');
const { broadcastMessage } = require('../lib/chatEvents');

const isParticipant = async (conversationId, userId) => {
  const conversation = await Conversation.findById(conversationId).select('participants');
  return Boolean(
    conversation && conversation.participants.some((p) => p.toString() === userId.toString())
  );
};

const registerSocketHandlers = (io, socket) => {
  const userId = socket.userId;

  socket.on('message:send', async (payload = {}, callback) => {
    try {
      const { conversationId, content = '', image = '' } = payload;
      if (!conversationId) throw new Error('conversationId is required');
      if (!content && !image) throw new Error('Message content or an image is required');
      if (!(await isParticipant(conversationId, userId))) {
        throw new Error('Not a participant of this conversation');
      }

      const message = await sendMessage({ conversationId, senderId: userId, content, image });
      const populated = await Message.findById(message._id).populate(
        'sender',
        'username displayName avatar'
      );
      await broadcastMessage(io, populated);

      if (typeof callback === 'function') {
        callback({ success: true, message: populated.toJSON() });
      }
    } catch (err) {
      console.error('message:send error:', err.message);
      if (typeof callback === 'function') {
        callback({ success: false, error: err.message });
      }
    }
  });

  socket.on('message:read', async ({ conversationId, messageIds = [] } = {}) => {
    try {
      if (!conversationId || messageIds.length === 0) return;
      if (!(await isParticipant(conversationId, userId))) return;

      const result = await Message.updateMany(
        {
          _id: { $in: messageIds },
          conversation: conversationId,
          sender: { $ne: userId },
          'readBy.user': { $ne: userId },
        },
        {
          $set: { status: 'read' },
          $push: { readBy: { user: userId, readAt: new Date() } },
        }
      );

      if (result.modifiedCount > 0) {
        io.to(conversationId).emit('message:read', {
          conversationId,
          messageIds,
          status: 'read',
          readerId: userId,
        });
      }
    } catch (err) {
      console.error('message:read error:', err.message);
    }
  });

  socket.on('typing:start', async ({ conversationId } = {}) => {
    try {
      if (!conversationId || !(await isParticipant(conversationId, userId))) return;
      socket.to(conversationId).emit('typing:indicator', {
        conversationId,
        userId,
        username: socket.user.displayName || socket.user.username,
        isTyping: true,
      });
    } catch (err) {
      console.error('typing:start error:', err.message);
    }
  });

  socket.on('typing:stop', async ({ conversationId } = {}) => {
    try {
      if (!conversationId || !(await isParticipant(conversationId, userId))) return;
      socket.to(conversationId).emit('typing:indicator', {
        conversationId,
        userId,
        username: socket.user.displayName || socket.user.username,
        isTyping: false,
      });
    } catch (err) {
      console.error('typing:stop error:', err.message);
    }
  });
};

module.exports = { registerSocketHandlers };
