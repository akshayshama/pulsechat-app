const User = require('../models/User');
const { signToken, cookieOptions, COOKIE_NAME } = require('../lib/generateToken');

const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, cookieOptions());
};

const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
};

const signup = async (req, res, next) => {
  try {
    const { username, email, phoneNumber, password } = req.body || {};

    if (!username || !email || !phoneNumber || !password) {
      return res.status(400).json({ message: 'Username, email, phone number and password are required' });
    }

    const user = await User.create({
      username,
      email,
      phoneNumber,
      password,
      displayName: username,
    });

    const token = signToken(user._id);
    setAuthCookie(res, token);
    res.status(201).json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    setAuthCookie(res, token);
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully' });
};

const getMe = (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
};

const updateProfile = async (req, res, next) => {
  try {
    const { displayName, bio, avatar } = req.body || {};
    const updates = {};

    if (displayName !== undefined) {
      const trimmed = String(displayName).trim();
      if (!trimmed || trimmed.length > 50) {
        return res.status(400).json({ message: 'Display name must be 1-50 characters' });
      }
      updates.displayName = trimmed;
    }
    if (bio !== undefined) {
      const trimmed = String(bio).trim();
      if (trimmed.length > 160) {
        return res.status(400).json({ message: 'Bio cannot exceed 160 characters' });
      }
      updates.bio = trimmed;
    }
    if (avatar !== undefined) {
      updates.avatar = avatar;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, login, logout, getMe, updateProfile };
