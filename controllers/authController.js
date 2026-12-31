const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

function signToken(adminId) {
  if (!process.env.JWT_SECRET) {
    const err = new Error('Server JWT_SECRET is not configured.');
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign({ id: adminId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function getCookieOptions({ includeMaxAge = true } = {}) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const options = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
  if (includeMaxAge) {
    options.maxAge = 7 * 24 * 60 * 60 * 1000;
  }
  return options;
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(admin._id);
    res.cookie('adolf_admin_token', token, getCookieOptions());

    return res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

function logout(_req, res) {
  res.clearCookie('adolf_admin_token', getCookieOptions({ includeMaxAge: false }));
  return res.json({ message: 'Logged out successfully.' });
}

function getMe(req, res) {
  return res.json({ admin: req.admin });
}

module.exports = { login, logout, getMe };
