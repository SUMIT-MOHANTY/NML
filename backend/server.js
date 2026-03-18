const app = require('./app');
const logger = require('./config/logger');
const sequelize = require('./config/database');

const PORT = process.env.PORT || 3000;

// Sync database models
sequelize.sync({ alter: process.env.NODE_ENV === 'development' })
  .then(() => {
    logger.info('Database synchronized');

    // Start the server
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  })
  .catch(error => {
    logger.error('Failed to sync database:', { error: error.message });
  });
