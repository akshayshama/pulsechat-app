const express = require('express');
const { uploadImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');
const upload = require('../lib/upload');

const router = express.Router();

router.post('/', protect, upload.single('file'), uploadImage);

module.exports = router;
