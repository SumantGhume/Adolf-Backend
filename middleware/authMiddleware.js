const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

async function protectAdmin(req, res, next) {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.adolf_admin_token) {
      token = req.cookies.adolf_admin_token;
    }

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: 'Server JWT_SECRET is not configured.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id).select('-passwordHash');

    if (!admin) {
      return res.status(401).json({ message: 'Admin account not found or token invalid.' });
    }

    req.admin = admin;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}

module.exports = { protectAdmin };
