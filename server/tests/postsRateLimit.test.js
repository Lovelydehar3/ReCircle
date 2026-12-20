const { describe, test, expect, beforeAll, afterAll } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

const API = '/api/v1';

beforeAll(async () => {
  await connectTestDb();
  await clearTestDb();
});

afterAll(async () => {
  await clearTestDb();
  await disconnectTestDb();
});

describe('post creation rate limit', () => {
  test('limits POST /posts to 60 per 15 min per IP but not GET /posts', async () => {
    const user = await User.create({
      name: 'Rate Tester',
      email: 'rate@example.com',
      passwordHash: 'not-a-real-hash',
      department: 'Mechanical',
      year: 1,
    });
    const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '1h' });
    const headers = { Authorization: `Bearer ${token}` };

    for (let i = 0; i < 60; i += 1) {
      const res = await request(app).post(`${API}/posts`).set(headers).send({});
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    }

    const limited = await request(app).post(`${API}/posts`).set(headers).send({});
    expect(limited.status).toBe(429);
    expect(limited.body).toEqual({
      message: 'Too many requests. Please try again later.',
      code: 'RATE_LIMITED',
    });

    for (let i = 0; i < 3; i += 1) {
      const feed = await request(app).get(`${API}/posts`).set(headers);
      expect(feed.status).toBe(200);
    }
  });
});
