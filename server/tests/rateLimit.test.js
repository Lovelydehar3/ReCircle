const { describe, test, expect } = require('@jest/globals');
const request = require('supertest');
const app = require('../src/app');

const API = '/api/v1';

describe('auth rate limit', () => {
  test('limits POST register/login to 60 per 15 min per IP but not GET /auth/me', async () => {
    for (let i = 0; i < 60; i += 1) {
      const res = await request(app).post(`${API}/auth/login`).send({});
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    }

    const limitedLogin = await request(app).post(`${API}/auth/login`).send({});
    expect(limitedLogin.status).toBe(429);
    expect(limitedLogin.body).toEqual({
      message: 'Too many requests. Please try again later.',
      code: 'RATE_LIMITED',
    });

    const limitedRegister = await request(app).post(`${API}/auth/register`).send({});
    expect(limitedRegister.status).toBe(429);
    expect(limitedRegister.body.code).toBe('RATE_LIMITED');

    for (let i = 0; i < 3; i += 1) {
      const me = await request(app).get(`${API}/auth/me`);
      expect(me.status).toBe(401);
      expect(me.body.code).toBe('AUTH_REQUIRED');
    }
  });
});
