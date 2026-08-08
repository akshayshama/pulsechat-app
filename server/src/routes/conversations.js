const express = require('express');
const {
  getConversations,
  getOrCreateConversation,
} = require('../controllers/conversationController');
const {
  getMessages,
  createMessage,
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getConversations);
router.post('/', getOrCreateConversation);

router.get('/:id/messages', getMessages);
router.post('/:id/messages', createMessage);

module.exports = router;
