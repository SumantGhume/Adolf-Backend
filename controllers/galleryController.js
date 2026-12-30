const GalleryItem = require('../models/GalleryItem');
const { uploadBufferToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

async function getGallery(req, res, next) {
  try {
    const { category } = req.query;
    const filter = category && category !== 'All' ? { category } : {};
    const items = await GalleryItem.find(filter).sort({ order: 1, createdAt: -1 });
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
}

async function uploadGalleryItems(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please attach at least one image file.' });
    }

    const baseTitle = req.body.title ? String(req.body.title).trim() : 'ADOLF Engineering Showcase';
    const caption = req.body.caption ? String(req.body.caption).trim() : '';
    const category = req.body.category ? String(req.body.category).trim() : 'PCB Hardware';

    const count = await GalleryItem.countDocuments();

    const uploaded = await Promise.all(
      req.files.map((file) => uploadBufferToCloudinary(file.buffer, 'adolf-solutions/gallery'))
    );

    const createdItems = await GalleryItem.insertMany(
      uploaded.map((asset, idx) => ({
        title: req.files.length > 1 ? `${baseTitle} #${idx + 1}` : baseTitle,
        caption,
        category,
        imageUrl: asset.url,
        public_id: asset.public_id,
        order: count + idx,
      }))
    );

    return res.status(201).json({ items: createdItems });
  } catch (error) {
    return next(error);
  }
}

async function deleteGalleryItem(req, res, next) {
  try {
    const item = await GalleryItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Gallery item not found.' });
    }

    await deleteFromCloudinary(item.public_id);
    await item.deleteOne();

    return res.json({ message: 'Gallery item deleted from database and Cloudinary.' });
  } catch (error) {
    return next(error);
  }
}

async function reorderGalleryItems(req, res, next) {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ message: 'orderedIds array is required.' });
    }

    await Promise.all(
      orderedIds.map((id, index) => GalleryItem.findByIdAndUpdate(id, { order: index }))
    );

    const items = await GalleryItem.find().sort({ order: 1, createdAt: -1 });
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getGallery,
  uploadGalleryItems,
  deleteGalleryItem,
  reorderGalleryItems,
};
