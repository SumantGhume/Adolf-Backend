const Product = require('../models/Product');
const GalleryItem = require('../models/GalleryItem');
const Inquiry = require('../models/Inquiry');

async function getDashboardStats(_req, res, next) {
  try {
    const [products, galleryCount, unreadInquiries, totalInquiries] = await Promise.all([
      Product.find({}, 'category images'),
      GalleryItem.countDocuments(),
      Inquiry.countDocuments({ isRead: false }),
      Inquiry.countDocuments(),
    ]);

    const productImagesCount = products.reduce(
      (sum, product) => sum + (product.images ? product.images.length : 0),
      0
    );
    const activeCategories = new Set(products.map((product) => product.category)).size;

    return res.json({
      stats: {
        totalProducts: products.length,
        totalUploadedImages: productImagesCount + galleryCount,
        productImagesCount,
        galleryCount,
        activeCategories,
        unreadInquiries,
        totalInquiries,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getDashboardStats };
