const User = require('../models/User');
const { verifyToken, COOKIE_NAME } = require('../lib/generateToken');

/**
 * JWT verification middleware. Reads the token from the httpOnly cookie
 * (preferred), falling back to an Authorization: Bearer header for
 * programmatic clients / socket handshakes.
 */
const protect = async (req, res, next) => {
  let token = req.cookies?.[COOKIE_NAME];

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }
    req.user = user;
    req.token = token;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
  }
};

module.exports = { protect };
