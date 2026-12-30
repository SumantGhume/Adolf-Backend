const multer = require('multer');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

// Strictly use memoryStorage for Vercel serverless compatibility (ephemeral/read-only FS)
const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error('Unsupported file format. Only JPEG, PNG, WEBP, and AVIF images are allowed.');
    err.statusCode = 400;
    cb(err, false);
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 4 * 1024 * 1024, // 4MB max per file (safe under Vercel's 4.5MB body cap)
    files: 5,
  },
});

module.exports = upload;
