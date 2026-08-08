require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const Conversation = require('./src/models/Conversation');
const Message = require('./src/models/Message');

const TEST = /^(proda_|prodb_|probe_|probeb_|testtmp|tmpx)/i;

async function main() {
  await connectDB();
  const users = await User.find({}).select('username email').lean();
  const targets = users.filter((u) => TEST.test(u.username) || TEST.test(u.email));

  if (targets.length === 0) {
    console.log('No test users found. All clean.');
  } else {
    const ids = targets.map((t) => t._id);
    const convos = await Conversation.find({ participants: { $in: ids } }).select('_id').lean();
    const convIds = convos.map((c) => c._id);

    const msgDel = await Message.deleteMany({ conversation: { $in: convIds } });
    const convDel = await Conversation.deleteMany({ _id: { $in: convIds } });
    const userDel = await User.deleteMany({ _id: { $in: ids } });

    console.log(`Deleted ${userDel.deletedCount} users, ${convDel.deletedCount} conversations, ${msgDel.deletedCount} messages.`);
    console.log('Removed:', targets.map((t) => t.username).join(', '));
  }

  const remaining = await User.find({}).select('username email').lean();
  console.log('Remaining users in Atlas:', JSON.stringify(remaining));

  await mongoose.disconnect();
}

main().catch((e) => { console.error('ERROR:', e.message); process.exit(1); });
