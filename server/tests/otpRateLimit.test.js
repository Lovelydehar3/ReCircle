const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const app = require('../src/app');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

jest.mock('../src/services/mail.service', () => ({
  sendOtpEmail: jest.fn(() => Promise.resolve({ delivered: true })),
}));
const mailService = require('../src/services/mail.service');

const API = '/api/v1';
const student = {
  name: 'Asha Verma',
  email: 'limit@example.com',
  password: 'StrongPass123',
  department: 'Computer Science & Engineering',
  year: 2,
};

const rateLimitedBody = {
  message: 'Too many requests. Please try again later.',
  code: 'RATE_LIMITED',
};

beforeAll(async () => {
  await connectTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

beforeEach(async () => {
  app.locals.allowedEmailDomains = [];
  await clearTestDb();
});

describe('OTP rate limits', () => {
  test('limits OTP requests to 5 per 15 minutes per email with the shared 429 shape', async () => {
    for (let i = 0; i < 5; i += 1) {
      const res = await request(app)
        .post(`${API}/auth/register/request-otp`)
        .send({ ...student, email: 'Same@Example.com' });
      expect(res.status).toBe(200);
    }

    const limited = await request(app)
      .post(`${API}/auth/register/request-otp`)
      .send({ ...student, email: 'same@example.com' });
    expect(limited.status).toBe(429);
    expect(limited.body).toEqual(rateLimitedBody);
    expect(mailService.sendOtpEmail).toHaveBeenCalledTimes(5);
  });

  test('limits OTP routes to 20 per 15 minutes per IP across different emails', async () => {
    for (let i = 0; i < 20; i += 1) {
      const res = await request(app)
        .post(`${API}/auth/forgot-password`)
        .send({ email: `user${i}@example.com` });
      expect(res.status).toBe(200);
    }

    const limited = await request(app)
      .post(`${API}/auth/forgot-password`)
      .send({ email: 'user20@example.com' });
    expect(limited.status).toBe(429);
    expect(limited.body).toEqual(rateLimitedBody);
  });
});
