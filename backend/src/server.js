require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const registrationsRouter = require('./routes/registrations');
const phase1Router = require('./routes/phase1');
const eventRouter = require('./routes/event');
const adminRouter = require('./routes/admin');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 5001;
const IS_PROD = process.env.NODE_ENV === 'production';

// Required on Render / reverse proxies so rate-limiting & IP headers work accurately
app.set('trust proxy', 1);

app.use(helmet());

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

function isOriginAllowed(origin) {
  if (!origin) return true; // curl, health checks, server-to-server
  const clean = origin.replace(/\/+$/, '');
  if (allowedOrigins.includes('*') || allowedOrigins.includes(clean)) return true;
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(clean)) return true;
  if (!IS_PROD && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)) return true;
  return false;
}

app.use(
  cors({
    origin(origin, callback) {
      if (isOriginAllowed(origin)) return callback(null, true);
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-admin-key'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(morgan(IS_PROD ? 'combined' : 'dev'));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again shortly.' },
});

app.use('/api', apiLimiter);

// Root endpoint for quick Render / uptime checks
app.get('/', (_req, res) => {
  res.json({
    success: true,
    service: 'build-for-andhra-pradesh-api',
    health: '/api/health',
  });
});

// Health check
app.get('/api/health', (_req, res) => {
  const readyStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  res.json({
    success: true,
    service: 'build-for-andhra-pradesh-api',
    timestamp: new Date().toISOString(),
    database: readyStateMap[mongoose.connection.readyState] || 'unknown',
  });
});

app.use('/api/event', eventRouter);
app.use('/api/registrations', registrationsRouter);
app.use('/api/phase1', phase1Router);
app.use('/api/admin', adminRouter);

app.use(notFound);
app.use(errorHandler);

let server;

async function start() {
  const connected = await connectDB();
  if (!connected) {
    console.warn('[Server] Starting API without active MongoDB connection. Check MONGODB_URI.');
  }
  server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[API] Techno-Intellect Challenge For Frontier AP backend running on port ${PORT}`);
  });
}

async function shutdown(signal) {
  console.log(`[API] Received ${signal}, shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.disconnect().catch(() => {});
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

start();
