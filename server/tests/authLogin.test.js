const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

jest.mock('../src/services/mail.service', () => ({
  sendOtpEmail: jest.fn(() => Promise.resolve({ delivered: true })),
}));
const mailService = require('../src/services/mail.service');

const API = '/api/v1';
const student = {
  name: 'Asha Verma',
  email: 'asha@example.com',
  password: 'StrongPass123',
  department: 'Computer Science & Engineering',
  year: 2,
};

function requestOtp(overrides = {}) {
  return request(app)
    .post(`${API}/auth/register/request-otp`)
    .send({ ...student, ...overrides });
}

function latestMail() {
  const calls = mailService.sendOtpEmail.mock.calls;
  return calls.length ? calls[calls.length - 1][0] : null;
}

async function register(overrides = {}) {
  const requested = await requestOtp(overrides);
  if (requested.status !== 200) return requested;
  const mail = latestMail();
  return request(app)
    .post(`${API}/auth/register/verify`)
    .send({ email: mail.to, otp: mail.otp });
}

function login(overrides = {}) {
  return request(app)
    .post(`${API}/auth/login`)
    .send({
      email: student.email,
      password: student.password,
      ...overrides,
    });
}

function bearer(token) {
  return { Authorization: `Bearer ${token}` };
}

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

describe('POST /auth/login', () => {
  test('logs in with a case-insensitive email and returns an HS256 token', async () => {
    const created = await register();
    expect(created.status).toBe(201);

    const res = await login({ email: 'ASHA@Example.com' });
    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user.email).toBe(student.email);
    expect(res.body.user.passwordHash).toBeUndefined();

    const decodedHeader = jwt.decode(res.body.token, { complete: true });
    expect(decodedHeader.header.alg).toBe('HS256');
    const verified = jwt.verify(res.body.token, env.jwtSecret, { algorithms: ['HS256'] });
    expect(verified.sub).toBe(res.body.user._id);
  });

  test('returns the same 401 response for a wrong password and an unknown email', async () => {
    await register();

    const wrongPassword = await login({ password: 'WrongPass123' });
    const unknownEmail = await login({ email: 'nobody@example.com' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual({
      message: 'Invalid email or password',
      code: 'INVALID_CREDENTIALS',
    });
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  test('performs a dummy bcrypt compare when the email is not found', async () => {
    const compareSpy = jest.spyOn(bcrypt, 'compare');
    try {
      const res = await login({ email: 'ghost@example.com' });
      expect(res.status).toBe(401);
      expect(res.body.code).toBe('INVALID_CREDENTIALS');
      expect(compareSpy).toHaveBeenCalledTimes(1);
      expect(typeof compareSpy.mock.calls[0][1]).toBe('string');
      expect(compareSpy.mock.calls[0][1].startsWith('$2')).toBe(true);
    } finally {
      compareSpy.mockRestore();
    }
  });

  test('rejects an over-72-character password as invalid credentials', async () => {
    await register();

    const res = await login({ password: 'a'.repeat(73) });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      message: 'Invalid email or password',
      code: 'INVALID_CREDENTIALS',
    });
  });

  test('never matches a multi-byte password via bcrypt 72-byte truncation', async () => {
    const base = 'é'.repeat(36); // 36 characters, exactly 72 UTF-8 bytes
    const created = await register({ email: 'multibyte@example.com', password: base });
    expect(created.status).toBe(201);

    const exact = await login({ email: 'multibyte@example.com', password: base });
    expect(exact.status).toBe(200);

    const extended = await login({
      email: 'multibyte@example.com',
      password: `${base}x`,
    });
    expect(extended.status).toBe(401);
    expect(extended.body).toEqual({
      message: 'Invalid email or password',
      code: 'INVALID_CREDENTIALS',
    });
  });

  test('rejects a banned user with ACCOUNT_BANNED and invalidates their existing token', async () => {
    const created = await register();
    expect(created.status).toBe(201);

    await User.updateOne({ email: student.email }, { $set: { isBanned: true } });

    const correctPassword = await login();
    expect(correctPassword.status).toBe(403);
    expect(correctPassword.body).toEqual({
      message: 'This account has been banned',
      code: 'ACCOUNT_BANNED',
    });

    const wrongPassword = await login({ password: 'WrongPass123' });
    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.code).toBe('INVALID_CREDENTIALS');

    const me = await request(app)
      .get(`${API}/auth/me`)
      .set(bearer(created.body.token));
    expect(me.status).toBe(403);
    expect(me.body.code).toBe('ACCOUNT_BANNED');
  });
});

describe('GET /auth/me', () => {
  test('returns the current user for a valid Bearer token', async () => {
    const created = await register({ email: 'me@example.com' });

    const res = await request(app)
      .get(`${API}/auth/me`)
      .set(bearer(created.body.token));

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({
      _id: created.body.user._id,
      name: student.name,
      email: 'me@example.com',
      department: student.department,
      year: 2,
      role: 'STUDENT',
      isBanned: false,
    });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  test('returns AUTH_REQUIRED without a Bearer token and INVALID_TOKEN for bad tokens', async () => {
    const missing = await request(app).get(`${API}/auth/me`);
    expect(missing.status).toBe(401);
    expect(missing.body.code).toBe('AUTH_REQUIRED');

    const wrongScheme = await request(app)
      .get(`${API}/auth/me`)
      .set('Authorization', 'Basic abc123');
    expect(wrongScheme.status).toBe(401);
    expect(wrongScheme.body.code).toBe('AUTH_REQUIRED');

    const garbage = await request(app)
      .get(`${API}/auth/me`)
      .set('Authorization', 'Bearer not-a-jwt');
    expect(garbage.status).toBe(401);
    expect(garbage.body.code).toBe('INVALID_TOKEN');

    const created = await register({ email: 'me@example.com' });
    const userId = created.body.user._id;

    const wrongSecret = jwt.sign({ sub: userId }, 'another-secret-that-is-long-enough-1234', {
      algorithm: 'HS256',
      expiresIn: '1h',
    });
    const wrongSecretRes = await request(app)
      .get(`${API}/auth/me`)
      .set(bearer(wrongSecret));
    expect(wrongSecretRes.status).toBe(401);
    expect(wrongSecretRes.body.code).toBe('INVALID_TOKEN');

    const wrongAlgorithm = jwt.sign({ sub: userId }, env.jwtSecret, {
      algorithm: 'HS384',
      expiresIn: '1h',
    });
    const wrongAlgorithmRes = await request(app)
      .get(`${API}/auth/me`)
      .set(bearer(wrongAlgorithm));
    expect(wrongAlgorithmRes.status).toBe(401);
    expect(wrongAlgorithmRes.body.code).toBe('INVALID_TOKEN');
  });

  test('returns TOKEN_EXPIRED for an expired token', async () => {
    const created = await register({ email: 'expired@example.com' });
    const expiredToken = jwt.sign({ sub: created.body.user._id }, env.jwtSecret, {
      algorithm: 'HS256',
      expiresIn: -10,
    });

    const res = await request(app)
      .get(`${API}/auth/me`)
      .set(bearer(expiredToken));

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('TOKEN_EXPIRED');
  });

  test('rejects a valid token whose user no longer exists', async () => {
    const created = await register({ email: 'deleted@example.com' });
    await User.deleteOne({ email: 'deleted@example.com' });

    const res = await request(app)
      .get(`${API}/auth/me`)
      .set(bearer(created.body.token));

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('INVALID_TOKEN');
  });
});
