if (!process.env.VERCEL) {
  require('dotenv').config();
}
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const inquiryRoutes = require('./routes/inquiryRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

// Required behind Vercel's reverse proxy for accurate client IP & protocol headers
app.set('trust proxy', 1);

// Security headers (cross-origin resource sharing handled by cors middleware)
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

if (!isProd) {
  app.use(morgan('dev'));
}

// Strict CORS configuration driven by ALLOWED_ORIGINS env var
// Supports exact origins and optional wildcard patterns (e.g. https://*.vercel.app)
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

function isOriginAllowed(origin) {
  const normalized = origin.replace(/\/+$/, '');
  return allowedOrigins.some((pattern) => {
    if (pattern === '*') return true;
    if (pattern.includes('*')) {
      const escaped = pattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '[^/]+');
      return new RegExp(`^${escaped}$`).test(normalized);
    }
    return pattern === normalized;
  });
}

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser / server-to-server requests without an Origin header
    if (!origin) return callback(null, true);
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    const corsError = new Error(`CORS policy blocked origin: ${origin}`);
    corsError.statusCode = 403;
    return callback(corsError);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true, limit: '4mb' }));
app.use(cookieParser());

// Health check endpoint
app.get('/', (_req, res) => {
  res.json({
    service: 'ADOLF Solutions API',
    tagline: 'Together.... we can go miles',
    status: 'online',
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    await connectDB();
    res.json({
      status: 'ok',
      database: 'connected',
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected', message: err.message });
  }
});

// Ensure cached MongoDB connection on every API invocation (Vercel serverless safe)
app.use('/api', async (req, _res, next) => {
  if (req.method === 'OPTIONS') return next();
  try {
    await connectDB();
    return next();
  } catch (error) {
    return next(error);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

// Only bind a TCP port when executed directly in local/non-Vercel environments
if (require.main === module && !process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`ADOLF Solutions API listening on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB on startup:', err.message);
      process.exit(1);
    });
}

module.exports = app;
