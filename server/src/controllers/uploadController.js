const { cloudinary, configured } = require('../config/cloudinary');

const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const buffer = req.file.buffer;

    if (configured) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'pulsechat' },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(buffer);
      });
      return res.status(201).json({ url: result.secure_url });
    }

    // Fallback: embed as a data URI so uploads work without a Cloudinary key
    const dataUri = `data:${req.file.mimetype};base64,${buffer.toString('base64')}`;
    res.status(201).json({ url: dataUri });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadImage };
