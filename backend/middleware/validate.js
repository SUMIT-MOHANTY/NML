const { body, validationResult } = require('express-validator');
const logger = require('../config/logger');

// Validation middleware for registration
const validateRegistration = [
  // Email must be valid
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),

  // Password must be at least 8 characters
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),

  // Confirm password must match password
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match password');
      }
      return true;
    }),

  // Handle validation results
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn('Validation failed for registration', { errors: errors.array() });
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

module.exports = {
  validateRegistration
};
