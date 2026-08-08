require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const Conversation = require('./src/models/Conversation');
const Message = require('./src/models/Message');

const SEED = {
  alice: 'alice@example.com',
  bob: 'bob@example.com',
  charlie: 'charlie@example.com',
  dana: 'dana@example.com',
};

const cleanup = async () => {
  await connectDB();

  const criteria = Object.entries(SEED).map(([username, email]) => ({ username, email }));
  const seedUsers = await User.find({ $or: criteria });
  const ids = seedUsers.map((u) => u._id);

  const delUsers = await User.deleteMany({ _id: { $in: ids } });

  const delMessages = await Message.deleteMany({ sender: { $in: ids } });

  // Conversations made up entirely of seed users (both participants were seed)
  const seedOnly = ids.length
    ? await Conversation.aggregate([
        { $match: { $expr: { $setIsSubset: ['$participants', ids] } } },
        { $project: { _id: 1 } },
      ])
    : [];

  // Orphaned conversations — no surviving participant (covers re-runs where
  // seed users are already gone). A real conversation always has a live user.
  const orphaned = await Conversation.aggregate([
    { $lookup: { from: 'users', localField: 'participants', foreignField: '_id', as: 'matched' } },
    { $match: { $expr: { $eq: [{ $size: '$matched' }, 0] } } },
    { $project: { _id: 1 } },
  ]);

  const conversationIds = [...new Set([...seedOnly, ...orphaned].map((c) => c._id))];
  const delConvos = conversationIds.length
    ? await Conversation.deleteMany({ _id: { $in: conversationIds } })
    : { deletedCount: 0 };

  if (ids.length === 0 && delConvos.deletedCount === 0 && delMessages.deletedCount === 0) {
    console.log('No seed data found — DB is already clean.');
  } else {
    console.log(`Deleted ${delUsers.deletedCount} seed users`);
    console.log(`Deleted ${delMessages.deletedCount} seed messages`);
    console.log(`Deleted ${delConvos.deletedCount} seed conversations`);
  }
  await mongoose.disconnect();
};

cleanup().catch(async (err) => {
  console.error('Cleanup failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
