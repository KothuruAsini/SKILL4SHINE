/**
 * Main Server Setup
 * Express.js server configuration with MongoDB connection
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// ============================================================================
// ENVIRONMENT VARIABLES
// ============================================================================

const PORT = process.env.PORT || 8001;
const NODE_ENV = process.env.NODE_ENV || 'development';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/streak_tracking';
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// ============================================================================
// EXPRESS APP SETUP
// ============================================================================

const app = express();

// Security Middleware
app.use(helmet());
app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Parsing Middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));

// Logging Middleware
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ============================================================================
// MONGODB CONNECTION
// ============================================================================

const connectDatabase = async () => {
  try {
    const connection = await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: parseInt(process.env.DB_POOL_SIZE) || 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      retryWrites: true
    });

    console.log(`✅ MongoDB Connected: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    // Retry connection after 5 seconds
    setTimeout(connectDatabase, 5000);
  }
};

// ============================================================================
// ROUTES
// ============================================================================

const streakRoutes = require('./routes/streak');

// API Routes
app.use('/api/streak', streakRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Streak Tracking API',
    version: '1.0.0',
    status: 'OK',
    endpoints: {
      health: 'GET /api/streak/health',
      markActivity: 'POST /api/streak/:userId/mark-activity',
      checkIn: 'POST /api/streak/:userId/check-in',
      stats: 'GET /api/streak/:userId/stats',
      calendar: 'GET /api/streak/:userId/calendar/year',
      leaderboard: 'GET /api/streak/leaderboard'
    }
  });
});

// API Documentation
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'Streak Tracking API Documentation',
    version: '1.0.0',
    baseUrl: `http://localhost:${PORT}/api`,
    endpoints: [
      {
        method: 'POST',
        path: '/streak/:userId/mark-activity',
        description: 'Mark activity for a user on specific date',
        body: {
          date: 'ISO 8601 date (optional)',
          activityType: 'String (optional)',
          details: 'String (optional)'
        }
      },
      {
        method: 'POST',
        path: '/streak/:userId/check-in',
        description: 'Quick check-in for today'
      },
      {
        method: 'GET',
        path: '/streak/:userId/stats',
        description: 'Get all streak statistics'
      },
      {
        method: 'GET',
        path: '/streak/:userId/current-streak',
        description: 'Get current streak count'
      },
      {
        method: 'GET',
        path: '/streak/:userId/calendar/year?year=2026',
        description: 'Get full year calendar (all 12 months)'
      },
      {
        method: 'GET',
        path: '/streak/:userId/calendar/month?year=2026&month=1',
        description: 'Get specific month calendar'
      },
      {
        method: 'GET',
        path: '/streak/leaderboard?limit=10',
        description: 'Get top streakers'
      },
      {
        method: 'DELETE',
        path: '/streak/:userId/activity',
        description: 'Remove activity for specific date',
        body: { date: 'ISO 8601 date' }
      }
    ]
  });
});

// ============================================================================
// ERROR HANDLING MIDDLEWARE
// ============================================================================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('🔴 Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================================================
// SERVER STARTUP
// ============================================================================

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Start Express server
    const server = app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════╗
║     🔥 Streak Tracking API Server Started 🔥      ║
╠════════════════════════════════════════════════════╣
║                                                    ║
║  Server:        http://localhost:${PORT}
║  Environment:   ${NODE_ENV}
║  MongoDB:       ${MONGODB_URI}
║  CORS Origin:   ${CORS_ORIGIN}
║                                                    ║
║  API Docs:      http://localhost:${PORT}/api/docs
║  Health Check:  http://localhost:${PORT}/api/streak/health
║                                                    ║
╚════════════════════════════════════════════════════╝
      `);
    });

    // Graceful Shutdown
    process.on('SIGTERM', () => {
      console.log('\n⚠️  SIGTERM received. Shutting down gracefully...');
      server.close(() => {
        console.log('✅ Server closed');
        mongoose.connection.close();
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      console.log('\n⚠️  SIGINT received. Shutting down gracefully...');
      server.close(() => {
        console.log('✅ Server closed');
        mongoose.connection.close();
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

module.exports = app;
