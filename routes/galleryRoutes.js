const express = require('express');
const {
  getGallery,
  uploadGalleryItems,
  deleteGalleryItem,
  reorderGalleryItems,
} = require('../controllers/galleryController');
const { protectAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getGallery);
router.post('/', protectAdmin, upload.array('images', 5), uploadGalleryItems);
router.patch('/reorder', protectAdmin, reorderGalleryItems);
router.delete('/:id', protectAdmin, deleteGalleryItem);

module.exports = router;
