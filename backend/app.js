const express = require('express');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/auth');
const logger = require('./config/logger');

// Initialize express app
const app = express();

// Middleware
app.use(bodyParser.json());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

// Export the app for testing
module.exports = app;
