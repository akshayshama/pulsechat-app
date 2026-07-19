const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { chatHandler } = require('./chatHandler');
const { presenceHandler } = require('./presenceHandler');

const setupSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('User not found'));
      socket.userId = user._id.toString();
      socket.userName = user.displayName || user.username;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userName} (${socket.id})`);

    presenceHandler(io, socket);
    chatHandler(io, socket);

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userName} (${socket.id})`);
    });
  });
};

module.exports = setupSocket;
