const User = require('../models/User');
const Conversation = require('../models/Conversation');
const { isOnline } = require('./cache');

const buildConversationSummary = async (conversation, userId) => {
  const otherId = conversation.participants.find(
    (p) => p.toString() !== userId.toString()
  );
  if (!otherId) return null;

  const [other, populated] = await Promise.all([
    User.findById(otherId).select('username displayName avatar bio'),
    conversation.populate('lastMessage.sender', 'username displayName'),
  ]);
  if (!other) return null;

  const online = Boolean(await isOnline(otherId));

  return {
    _id: conversation._id,
    lastMessage: populated.lastMessage || null,
    otherUser: {
      _id: other._id,
      username: other.username,
      displayName: other.displayName || other.username,
      avatar: other.avatar,
      bio: other.bio,
      online,
    },
    updatedAt: conversation.updatedAt,
  };
};

/**
 * Emits a newly persisted message into the conversation room and pushes an
 * updated conversation summary to both participants' personal rooms so the
 * sidebar stays in sync (preview, ordering) in real time.
 */
const broadcastMessage = async (io, message) => {
  io.to(message.conversation.toString()).emit('message:new', message.toJSON());

  const conversation = await Conversation.findById(message.conversation);
  if (!conversation) return;

  for (const participantId of conversation.participants) {
    const summary = await buildConversationSummary(conversation, participantId);
    if (summary) {
      io.to(`user:${participantId}`).emit('conversation:update', summary);
    }
  }
};

module.exports = { buildConversationSummary, broadcastMessage };
