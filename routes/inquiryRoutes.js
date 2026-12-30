const express = require('express');
const {
  createInquiry,
  getInquiries,
  toggleInquiryRead,
  deleteInquiry,
} = require('../controllers/inquiryController');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', createInquiry);
router.get('/', protectAdmin, getInquiries);
router.patch('/:id', protectAdmin, toggleInquiryRead);
router.delete('/:id', protectAdmin, deleteInquiry);

module.exports = router;
