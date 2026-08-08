const mongoose = require('mongoose');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const { isOnline } = require('../lib/cache');
const { buildConversationSummary } = require('../lib/chatEvents');

const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id }).sort({ updatedAt: -1 });

    const results = await Promise.all(
      conversations.map((c) => buildConversationSummary(c, req.user._id))
    );

    res.json({ conversations: results.filter(Boolean) });
  } catch (err) {
    next(err);
  }
};

const getOrCreateConversation = async (req, res, next) => {
  try {
    const { participantId } = req.body || {};
    if (!participantId || !mongoose.Types.ObjectId.isValid(participantId)) {
      return res.status(400).json({ message: 'A valid participant id is required' });
    }
    if (participantId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot start a chat with yourself' });
    }

    const other = await User.findById(participantId).select('username displayName avatar bio');
    if (!other) return res.status(404).json({ message: 'User not found' });

    let conversation = await Conversation.findDirect(req.user._id, participantId);
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, participantId],
      });
    }

    const summary = await buildConversationSummary(conversation, req.user._id);
    res.status(201).json({ conversation: summary });
  } catch (err) {
    next(err);
  }
};

const searchUsers = async (req, res, next) => {
  try {
    const q = (req.query.search || '').trim();
    const query = { _id: { $ne: req.user._id } };

    if (q) {
      query.$or = [
        { username: { $regex: q, $options: 'i' } },
        { displayName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phoneNumber: { $regex: q, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('username displayName avatar bio phoneNumber')
      .limit(20);

    const withPresence = await Promise.all(
      users.map(async (u) => ({
        _id: u._id,
        username: u.username,
        displayName: u.displayName || u.username,
        avatar: u.avatar,
        bio: u.bio,
        phoneNumber: u.phoneNumber,
        online: await isOnline(u._id),
      }))
    );

    res.json({ users: withPresence });
  } catch (err) {
    next(err);
  }
};

module.exports = { getConversations, getOrCreateConversation, searchUsers };
