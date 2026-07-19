const Message = require('../models/Message');
const Room = require('../models/Room');
const { isOnline } = require('./presenceHandler');

const chatHandler = (io, socket) => {
  const userId = socket.userId;

  socket.on('chat:join-room', async (roomId) => {
    socket.join(roomId);
  });

  socket.on('chat:leave-room', (roomId) => {
    socket.leave(roomId);
  });

  socket.on('chat:send-message', async ({ roomId, content }, callback) => {
    try {
      const message = await Message.create({
        room: roomId,
        sender: userId,
        content,
        status: 'sent',
      });

      const populated = await Message.findById(message._id)
        .populate('sender', 'username displayName avatar');

      io.to(roomId).emit('chat:new-message', populated.toObject());

      const room = await Room.findById(roomId);
      const otherMembers = room.members.filter((m) => m.toString() !== userId.toString());

      const deliveredTo = [];
      for (const memberId of otherMembers) {
        const online = await isOnline(memberId);
        if (online) {
          deliveredTo.push(memberId);
        }
      }

      if (deliveredTo.length > 0) {
        await Message.findByIdAndUpdate(message._id, { status: 'delivered' });
        populated.status = 'delivered';
        io.to(roomId).emit('chat:message-status', {
          messageId: message._id,
          status: 'delivered',
        });
      }

      await Room.findByIdAndUpdate(roomId, {
        lastMessage: {
          content: content.slice(0, 100),
          sender: userId,
          timestamp: new Date(),
        },
      });

      otherMembers.forEach((memberId) => {
        io.to(memberId.toString()).emit('notification:new', {
          type: 'message',
          roomId,
          sender: populated.sender,
          preview: content.slice(0, 80),
        });
      });

      if (callback) callback({ success: true, message: populated });
    } catch (err) {
      if (callback) callback({ success: false, error: err.message });
    }
  });

  socket.on('chat:mark-read', async ({ roomId, messageIds }) => {
    try {
      const now = new Date();
      const update = {
        status: 'read',
        $push: { readBy: { user: userId, readAt: now } },
      };
      await Message.updateMany(
        { _id: { $in: messageIds }, 'readBy.user': { $ne: userId } },
        update
      );
      io.to(roomId).emit('chat:message-status', {
        messageIds,
        status: 'read',
        userId,
      });
    } catch (err) {
      console.error('mark-read error:', err.message);
    }
  });

  socket.on('chat:typing', ({ roomId, isTyping }) => {
    socket.to(roomId).emit('chat:typing-indicator', {
      userId,
      username: socket.userName,
      isTyping,
    });
  });
};

module.exports = { chatHandler };
