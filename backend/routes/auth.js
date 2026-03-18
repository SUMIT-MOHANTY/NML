const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { validateRegistration } = require('../middleware/validate');
const logger = require('../config/logger');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', validateRegistration, async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      logger.info(`Registration failed: Email ${email} already exists`);
      return res.status(409).json({ error: 'Email already exists' });
    }

    // Create new user
    const user = await User.create({
      email,
      password_hash: password, // Will be hashed by the beforeCreate hook
    });

    // Format response according to API contract
    const response = {
      id: user.id,
      email: user.email,
      createdAt: user.created_at.toISOString()
    };

    logger.info(`User registered successfully: ${email}`);
    return res.status(201).json(response);
  } catch (error) {
    logger.error('Error in user registration:', { error: error.message });
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
