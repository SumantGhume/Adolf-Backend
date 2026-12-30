const express = require('express');
const { getDashboardStats } = require('../controllers/adminController');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protectAdmin, getDashboardStats);

module.exports = router;
