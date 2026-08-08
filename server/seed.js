require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const Conversation = require('./src/models/Conversation');
const Message = require('./src/models/Message');

const users = [
  { username: 'alice', email: 'alice@example.com', phoneNumber: '+1 555 0100', password: 'password123', displayName: 'Alice', bio: 'Designer & morning person.' },
  { username: 'bob', email: 'bob@example.com', phoneNumber: '+1 555 0101', password: 'password123', displayName: 'Bob', bio: 'I build things for the web.' },
  { username: 'charlie', email: 'charlie@example.com', phoneNumber: '+1 555 0102', password: 'password123', displayName: 'Charlie', bio: 'Coffee, code, repeat.' },
  { username: 'dana', email: 'dana@example.com', phoneNumber: '+1 555 0103', password: 'password123', displayName: 'Dana', bio: 'Data nerd.' },
];

const seed = async () => {
  await connectDB();

  await Promise.all([User.deleteMany({}), Conversation.deleteMany({}), Message.deleteMany({})]);

  const created = {};
  for (const u of users) {
    created[u.username] = await User.create(u);
  }

  const pairs = [
    ['alice', 'bob'],
    ['alice', 'charlie'],
    ['bob', 'dana'],
  ];

  const seedChats = [
    {
      a: 'alice', b: 'bob',
      messages: [
        ['alice', 'Hey Bob! Just shipped the new landing page 🎉'],
        ['bob', 'Nice! Send me the preview link when you get a sec.'],
        ['alice', 'Will do. How is the API integration coming along?'],
        ['bob', 'Almost done — sockets are wired and presence is live.'],
        ['alice', 'PulseChat is really coming together.'],
      ],
    },
    {
      a: 'alice', b: 'charlie',
      messages: [
        ['charlie', 'Morning Alice! Standup moved to 10:30 today.'],
        ['alice', 'Noted, thanks for the heads up ☕'],
      ],
    },
    {
      a: 'bob', b: 'dana',
      messages: [
        ['bob', 'Dana, can you review the message schema before we merge?'],
        ['dana', 'On it. I’ll leave comments in the PR by noon.'],
      ],
    },
  ];

  for (const chat of seedChats) {
    const userA = created[chat.a];
    const userB = created[chat.b];
    const conversation = await Conversation.create({
      participants: [userA._id, userB._id],
    });

    for (const [from, text] of chat.messages) {
      const sender = created[from];
      const message = await Message.create({
        conversation: conversation._id,
        sender: sender._id,
        content: text,
        status: 'read',
      });
      conversation.lastMessage = {
        text,
        image: '',
        sender: sender._id,
        timestamp: message.createdAt,
      };
    }
    conversation.updatedAt = new Date();
    await conversation.save();
  }

  console.log('Seed complete. Demo users: alice / bob / charlie / dana (password: password123)');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
