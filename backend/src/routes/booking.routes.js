const express = require('express');
const { createBooking, getAllBookings } = require('../controllers/booking.controller');

const router = express.Router();

// POST - Create a new booking
router.post('/', createBooking);

// GET - Get all bookings
router.get('/', getAllBookings);

module.exports = router;
