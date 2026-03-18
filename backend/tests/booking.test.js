const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Booking = require('../src/models/booking.model');

describe('Booking API', () => {
  beforeAll(async () => {
    // Connect to a test database
    const mongoURI = process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/booking_system_test';
    await mongoose.connect(mongoURI);
  });

  afterAll(async () => {
    // Clean up database and close connection
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear the bookings collection before each test
    await Booking.deleteMany({});
  });

  describe('POST /api/bookings', () => {
    it('should create a new booking', async () => {
      const bookingData = {
        userId: '60d21b4667d0d8992e610c85',
        serviceId: '60d21b4667d0d8992e610c86',
        date: new Date(),
        startTime: '10:00',
        endTime: '11:00',
        notes: 'Test booking',
        status: 'pending'
      };

      const res = await request(app)
        .post('/api/bookings')
        .send(bookingData);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('_id');
      expect(res.body.data).toHaveProperty('userId', bookingData.userId);
      expect(res.body.data).toHaveProperty('serviceId', bookingData.serviceId);
    });

    it('should validate input data', async () => {
      // Missing required fields
      const invalidBookingData = {
        userId: '60d21b4667d0d8992e610c85',
        // Missing serviceId and other required fields
      };

      const res = await request(app)
        .post('/api/bookings')
        .send(invalidBookingData);

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('success', false);
    });
  });
});
