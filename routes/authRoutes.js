const express = require('express');
const { login, logout, getMe } = require('../controllers/authController');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);
router.post('/logout', logout);
router.get('/me', protectAdmin, getMe);

module.exports = router;
