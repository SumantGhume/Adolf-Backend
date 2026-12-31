const multer = require('multer');

function notFound(req, res, next) {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || 'Internal server error';

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File exceeds 4MB limit. Please compress the image before uploading.';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files in one request (maximum 5 images per upload).';
    }
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'ID'} format.`;
  }

  if (err.code === 11000) {
    statusCode = 409;
    const duplicateKey = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `Duplicate value for ${duplicateKey}. Please choose a unique value.`;
  }

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && !process.env.VERCEL && { stack: err.stack }),
  });
}

module.exports = { notFound, errorHandler };
