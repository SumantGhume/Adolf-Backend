const mongoose = require('mongoose');

const galleryItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Gallery title is required'],
      trim: true,
    },
    caption: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: 'PCB Hardware',
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
    },
    public_id: {
      type: String,
      required: [true, 'Cloudinary public_id is required'],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GalleryItem', galleryItemSchema);
