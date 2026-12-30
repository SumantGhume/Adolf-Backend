const express = require('express');
const {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  deleteProductImage,
  reorderProductImages,
} = require('../controllers/productController');
const { protectAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

router.post('/', protectAdmin, createProduct);
router.put('/:id', protectAdmin, updateProduct);
router.delete('/:id', protectAdmin, deleteProduct);

router.post('/:id/images', protectAdmin, upload.array('images', 5), uploadProductImages);
router.delete('/:id/images/:imageId', protectAdmin, deleteProductImage);
router.patch('/:id/images/reorder', protectAdmin, reorderProductImages);

module.exports = router;
