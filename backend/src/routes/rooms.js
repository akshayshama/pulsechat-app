const express = require('express');
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const rooms = await Room.find({ members: req.user._id })
      .populate('members', 'username displayName avatar')
      .populate('lastMessage.sender', 'username displayName')
      .sort({ updatedAt: -1 });
    res.json({ rooms });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { name, type, members } = req.body;
    const allMembers = [...new Set([...members, req.user._id.toString()])];

    if (type === 'direct') {
      const existing = await Room.findOne({
        type: 'direct',
        members: { $all: allMembers, $size: 2 },
      });
      if (existing) {
        return res.json({ room: existing });
      }
    }

    const room = await Room.create({
      name: type === 'direct' ? '' : name,
      type,
      members: allMembers,
      createdBy: req.user._id,
    });

    const populated = await Room.findById(room._id)
      .populate('members', 'username displayName avatar');

    res.status(201).json({ room: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate('members', 'username displayName avatar');
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json({ room });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/join', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (!room.members.includes(req.user._id)) {
      room.members.push(req.user._id);
      await room.save();
    }
    const populated = await Room.findById(room._id)
      .populate('members', 'username displayName avatar');
    res.json({ room: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
