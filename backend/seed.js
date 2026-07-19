require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Room = require('./src/models/Room');
const Message = require('./src/models/Message');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    await User.deleteMany({});
    await Room.deleteMany({});
    await Message.deleteMany({});

    const alice = await User.create({
      username: 'alice',
      email: 'alice@example.com',
      password: 'password123',
      displayName: 'Alice Wonder',
    });

    const bob = await User.create({
      username: 'bob',
      email: 'bob@example.com',
      password: 'password123',
      displayName: 'Bob Builder',
    });

    const charlie = await User.create({
      username: 'charlie',
      email: 'charlie@example.com',
      password: 'password123',
      displayName: 'Charlie Brown',
    });

    console.log('Users created:');
    console.log(`  alice@example.com / password123 (id: ${alice._id})`);
    console.log(`  bob@example.com / password123 (id: ${bob._id})`);
    console.log(`  charlie@example.com / password123 (id: ${charlie._id})`);

    const directRoom = await Room.create({
      name: '',
      type: 'direct',
      members: [alice._id, bob._id],
      createdBy: alice._id,
    });

    const groupRoom = await Room.create({
      name: 'General Chat',
      type: 'group',
      members: [alice._id, bob._id, charlie._id],
      createdBy: alice._id,
    });

    const msg1 = await Message.create({
      room: groupRoom._id,
      sender: alice._id,
      content: 'Hey everyone! Welcome to PulseChat 🎉',
      status: 'sent',
    });

    const msg2 = await Message.create({
      room: groupRoom._id,
      sender: bob._id,
      content: 'This is awesome! Real-time messaging works!',
      status: 'sent',
    });

    const msg3 = await Message.create({
      room: groupRoom._id,
      sender: charlie._id,
      content: 'Love the dark mode UI 😎',
      status: 'sent',
    });

    await Room.findByIdAndUpdate(groupRoom._id, {
      lastMessage: { content: msg3.content.slice(0, 100), sender: charlie._id, timestamp: msg3.createdAt },
    });

    const msg4 = await Message.create({
      room: directRoom._id,
      sender: alice._id,
      content: 'Hey Bob, how are you?',
      status: 'sent',
    });

    const msg5 = await Message.create({
      room: directRoom._id,
      sender: bob._id,
      content: 'Doing great Alice! Working on PulseChat 🚀',
      status: 'sent',
    });

    await Room.findByIdAndUpdate(directRoom._id, {
      lastMessage: { content: msg5.content.slice(0, 100), sender: bob._id, timestamp: msg5.createdAt },
    });

    console.log('\nRooms created:');
    console.log(`  Direct (Alice <-> Bob): ${directRoom._id}`);
    console.log(`  Group "General Chat": ${groupRoom._id}`);
    console.log('\nSeed complete! 🎉');
    console.log('\nLogin with any email above and password123');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
