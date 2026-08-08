const express = require('express');
const { updateProfile } = require('../controllers/authController');
const { searchUsers } = require('../controllers/conversationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', searchUsers);
router.put('/me', updateProfile);

module.exports = router;
