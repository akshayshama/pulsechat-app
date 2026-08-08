const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { isOnline } = require('../lib/cache');
const { broadcastMessage } = require('../lib/chatEvents');

/**
 * Persists a message and updates the conversation's lastMessage preview.
 * Status is 'delivered' immediately if the recipient is online.
 */
const sendMessage = async ({ conversationId, senderId, content = '', image = '' }) => {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    const err = new Error('Conversation not found');
    err.statusCode = 404;
    throw err;
  }
  if (!conversation.participants.some((p) => p.toString() === senderId.toString())) {
    const err = new Error('Not a participant of this conversation');
    err.statusCode = 403;
    throw err;
  }

  const otherId = conversation.participants.find((p) => p.toString() !== senderId.toString());
  const recipientOnline = otherId ? await isOnline(otherId) : false;

  const message = await Message.create({
    conversation: conversationId,
    sender: senderId,
    content,
    image,
    status: recipientOnline ? 'delivered' : 'sent',
  });

  await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: {
      text: content,
      image,
      sender: senderId,
      timestamp: new Date(),
    },
  });

  return message;
};

const getMessages = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const conversationId = req.params.id;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    if (!conversation.participants.some((p) => p.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not a participant of this conversation' });
    }

    const filter = { conversation: conversationId };
    if (req.query.before) {
      const beforeMessage = await Message.findById(req.query.before).select('createdAt');
      if (beforeMessage) filter.createdAt = { $lt: beforeMessage.createdAt };
    }

    const messages = await Message.find(filter)
      .populate('sender', 'username displayName avatar')
      .sort({ createdAt: -1 })
      .limit(limit + 1);

    const hasMore = messages.length > limit;
    const slice = hasMore ? messages.slice(0, limit) : messages;

    res.json({ messages: slice.reverse(), hasMore });
  } catch (err) {
    next(err);
  }
};

const createMessage = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const { content = '', image = '' } = req.body || {};

    if (!content && !image) {
      return res.status(400).json({ message: 'Message content or an image is required' });
    }

    const message = await sendMessage({
      conversationId: req.params.id,
      senderId: req.user._id,
      content,
      image,
    });

    const populated = await Message.findById(message._id).populate(
      'sender',
      'username displayName avatar'
    );
    await broadcastMessage(io, populated);

    res.status(201).json({ message: populated.toJSON() });
  } catch (err) {
    next(err);
  }
};

module.exports = { sendMessage, getMessages, createMessage };
