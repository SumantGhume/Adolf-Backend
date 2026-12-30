const Product = require('../models/Product');
const { uploadBufferToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

function toSlug(value = '') {
  return value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function getProducts(req, res, next) {
  try {
    const { category, featured, search } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (featured === 'true') {
      filter.featured = true;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const products = await Product.find(filter).sort({ order: 1, createdAt: 1 });
    return res.json({ products });
  } catch (error) {
    return next(error);
  }
}

async function getProductBySlug(req, res, next) {
  try {
    const product = await Product.findOne({ slug: req.params.slug.toLowerCase() });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    return res.json({ product });
  } catch (error) {
    return next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const {
      title,
      slug,
      category,
      badge,
      shortDescription,
      fullDescription,
      specs,
      features,
      applications,
      featured,
      order,
    } = req.body;

    const computedSlug = toSlug(slug || title);
    if (!computedSlug) {
      return res.status(400).json({ message: 'Valid product title or slug is required.' });
    }

    const product = await Product.create({
      title,
      slug: computedSlug,
      category,
      badge: badge || 'Industrial Grade',
      shortDescription,
      fullDescription,
      specs: Array.isArray(specs) ? specs : [],
      features: Array.isArray(features) ? features : [],
      applications: Array.isArray(applications) ? applications : [],
      featured: Boolean(featured),
      order: Number.isFinite(Number(order)) ? Number(order) : 0,
    });

    return res.status(201).json({ product });
  } catch (error) {
    return next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const allowedFields = [
      'title',
      'category',
      'badge',
      'shortDescription',
      'fullDescription',
      'specs',
      'features',
      'applications',
      'featured',
      'order',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    if (req.body.slug) {
      product.slug = toSlug(req.body.slug);
    }

    await product.save();
    return res.json({ product });
  } catch (error) {
    return next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // Delete all associated Cloudinary images cleanly
    await Promise.all(
      (product.images || []).map((img) => deleteFromCloudinary(img.public_id).catch(() => null))
    );

    await product.deleteOne();
    return res.json({ message: 'Product and associated images deleted.' });
  } catch (error) {
    return next(error);
  }
}

async function uploadProductImages(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please attach at least one image file.' });
    }

    const caption = req.body.caption ? String(req.body.caption).trim() : '';
    const hasPrimary = product.images.some((img) => img.isPrimary);

    const uploaded = await Promise.all(
      req.files.map((file) =>
        uploadBufferToCloudinary(file.buffer, `adolf-solutions/products/${product.slug}`)
      )
    );

    const newImageDocs = uploaded.map((item, idx) => ({
      url: item.url,
      public_id: item.public_id,
      caption,
      isPrimary: !hasPrimary && idx === 0,
    }));

    product.images.push(...newImageDocs);
    await product.save();

    return res.status(201).json({ product, uploadedCount: newImageDocs.length });
  } catch (error) {
    return next(error);
  }
}

async function deleteProductImage(req, res, next) {
  try {
    const { id, imageId } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const targetImage = product.images.id(imageId);
    if (!targetImage) {
      return res.status(404).json({ message: 'Image not found on this product.' });
    }

    const wasPrimary = targetImage.isPrimary;
    const publicId = targetImage.public_id;

    // Remove actual asset from Cloudinary first
    await deleteFromCloudinary(publicId);

    targetImage.deleteOne();

    // If primary image was deleted, promote the first remaining image
    if (wasPrimary && product.images.length > 0) {
      product.images[0].isPrimary = true;
    }

    await product.save();
    return res.json({ product, message: 'Image removed from database and Cloudinary.' });
  } catch (error) {
    return next(error);
  }
}

async function reorderProductImages(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const { orderedIds, primaryImageId } = req.body;

    if (Array.isArray(orderedIds) && orderedIds.length > 0) {
      const imageMap = new Map(product.images.map((img) => [img._id.toString(), img]));
      const reordered = [];

      orderedIds.forEach((imgId) => {
        const match = imageMap.get(String(imgId));
        if (match) {
          reordered.push(match);
          imageMap.delete(String(imgId));
        }
      });

      // Append any remaining images not explicitly listed
      imageMap.forEach((remaining) => reordered.push(remaining));
      product.images = reordered;
    }

    if (primaryImageId) {
      product.images.forEach((img) => {
        img.isPrimary = img._id.toString() === String(primaryImageId);
      });
    } else if (product.images.length > 0 && !product.images.some((img) => img.isPrimary)) {
      product.images[0].isPrimary = true;
    }

    await product.save();
    return res.json({ product });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  deleteProductImage,
  reorderProductImages,
};
