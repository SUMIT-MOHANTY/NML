const Booking = require('../models/booking.model');
const { bookingValidation } = require('../utils/validation');
const logger = require('../utils/logger');

// Create a new booking
const createBooking = async (req, res) => {
  try {
    // Validate request body
    const { error } = bookingValidation(req.body);
    if (error) {
      logger.error(`Validation error: ${error.details[0].message}`);
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    // Create new booking instance
    const newBooking = new Booking({
      userId: req.body.userId,
      serviceId: req.body.serviceId,
      date: req.body.date,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      notes: req.body.notes || '',
      status: req.body.status || 'pending'
    });

    // Save booking to database
    const savedBooking = await newBooking.save();
    logger.info(`Booking created with ID: ${savedBooking._id}`);

    return res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: savedBooking
    });
  } catch (error) {
    logger.error(`Error creating booking: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message
    });
  }
};

// Get all bookings
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find();
    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    logger.error(`Error fetching bookings: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

module.exports = {
  createBooking,
  getAllBookings
};
