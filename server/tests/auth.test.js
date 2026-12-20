const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

const API = '/api/v1';
const student = {
  name: 'Asha Verma',
  email: 'asha@example.com',
  password: 'StrongPass123',
  department: 'Computer Science & Engineering',
  year: 2,
};

function register(overrides = {}) {
  return request(app)
    .post(`${API}/auth/register`)
    .send({ ...student, ...overrides });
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

describe('POST /auth/register', () => {
  test('registers any valid email when the domain gate is empty', async () => {
    const res = await register({ email: 'Student@Gmail.COM' });

    expect(res.status).toBe(201);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user).toMatchObject({
      name: student.name,
      email: 'student@gmail.com',
      department: student.department,
      year: 2,
      role: 'STUDENT',
      isBanned: false,
    });
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.createdAt).toBeTruthy();

    const stored = await User.findOne({ email: 'student@gmail.com' }).select('+passwordHash');
    expect(stored).toBeTruthy();
    expect(stored.passwordHash).not.toBe(student.password);
    expect(bcrypt.getRounds(stored.passwordHash)).toBe(10);
    await expect(bcrypt.compare(student.password, stored.passwordHash)).resolves.toBe(true);
  });

  test('ignores client-supplied role/isBanned and stores optional fields', async () => {
    const res = await register({
      email: 'optional@example.com',
      role: 'ADMIN',
      isBanned: true,
      hostel: 'Block A',
      rollNo: '21CS01',
    });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('STUDENT');
    expect(res.body.user.isBanned).toBe(false);
    expect(res.body.user.hostel).toBe('Block A');
    expect(res.body.user.rollNo).toBe('21CS01');
  });

  test('validates field rules and password length boundaries', async () => {
    const invalidCases = [
      { label: 'invalid email', overrides: { email: 'not-an-email' }, field: 'email' },
      { label: 'short password', overrides: { password: 'short7!' }, field: 'password' },
      { label: 'long password', overrides: { password: 'a'.repeat(73) }, field: 'password' },
      {
        label: 'multi-byte password over 72 bytes',
        overrides: { password: 'é'.repeat(37) },
        field: 'password',
      },
      { label: 'short name', overrides: { name: 'A' }, field: 'name' },
      { label: 'long department', overrides: { department: 'd'.repeat(61) }, field: 'department' },
      { label: 'year out of range', overrides: { year: 5 }, field: 'year' },
      { label: 'non-integer year', overrides: { year: 2.5 }, field: 'year' },
    ];

    for (const item of invalidCases) {
      const res = await register(item.overrides);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(res.body.message).toBe('Validation failed');
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(res.body.errors.map((issue) => issue.field)).toContain(item.field);
    }

    expect(await User.countDocuments()).toBe(0);

    const maxLength = await register({
      email: 'max@example.com',
      password: 'a'.repeat(72),
    });
    expect(maxLength.status).toBe(201);
  });

  test('rejects a case-insensitive duplicate email with 409', async () => {
    const first = await register();
    expect(first.status).toBe(201);

    const second = await register({ email: 'ASHA@Example.com' });
    expect(second.status).toBe(409);
    expect(second.body.code).toBe('EMAIL_ALREADY_EXISTS');
    expect(second.body.errors).toEqual([
      { field: 'email', message: 'An account with this email already exists' },
    ]);
    expect(await User.countDocuments()).toBe(1);
  });

  test('enforces ALLOWED_EMAIL_DOMAINS when set (case-insensitive exact domain)', async () => {
    app.locals.allowedEmailDomains = ['example.com', 'campus.edu'];

    const allowed = await register({ email: 'New.Student@CAMPUS.EDU' });
    expect(allowed.status).toBe(201);
    expect(allowed.body.user.email).toBe('new.student@campus.edu');

    const denied = await register({ email: 'someone@other.com' });
    expect(denied.status).toBe(400);
    expect(denied.body.code).toBe('EMAIL_DOMAIN_NOT_ALLOWED');
    expect(denied.body.errors).toEqual([
      { field: 'email', message: 'Email domain is not allowed' },
    ]);
    expect(await User.countDocuments()).toBe(1);

    const lookalike = await register({ email: 'someone@notexample.com' });
    expect(lookalike.status).toBe(400);
    expect(lookalike.body.code).toBe('EMAIL_DOMAIN_NOT_ALLOWED');
  });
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
