const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/database');
const User = require('../models/User');

// Setup and teardown
beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  await User.destroy({ where: {} });
});

describe('User Registration API', () => {
  test('Should register a new user with valid data', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('email', 'test@example.com');
    expect(response.body).toHaveProperty('createdAt');
  });

  test('Should return 409 if email already exists', async () => {
    // Create a user first
    await User.create({
      email: 'existing@example.com',
      password_hash: 'hashedpassword'
    });

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'existing@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      });

    expect(response.status).toBe(409);
    expect(response.body).toHaveProperty('error', 'Email already exists');
  });

  test('Should return 400 if password is too short', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'short',
        confirmPassword: 'short'
      });

    expect(response.status).toBe(400);
  });

  test('Should return 400 if passwords do not match', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        confirmPassword: 'differentpassword'
      });

    expect(response.status).toBe(400);
  });
});
