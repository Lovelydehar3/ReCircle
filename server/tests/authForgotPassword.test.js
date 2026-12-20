const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const PasswordReset = require('../src/models/PasswordReset');
const { hashOtp } = require('../src/utils/otp');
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

function forgot(email) {
  return request(app).post(`${API}/auth/forgot-password`).send({ email });
}

function reset(email, otp, newPassword) {
  return request(app)
    .post(`${API}/auth/reset-password`)
    .send({ email, otp, newPassword });
}

function login(email, password) {
  return request(app).post(`${API}/auth/login`).send({ email, password });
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

describe('POST /auth/forgot-password', () => {
  test('returns the same response for existing, unknown and banned emails; only mails eligible users', async () => {
    const active = await register({ email: 'active@example.com' });
    expect(active.status).toBe(201);
    const banned = await register({ email: 'banned@example.com' });
    expect(banned.status).toBe(201);
    await User.updateOne({ email: 'banned@example.com' }, { $set: { isBanned: true } });
    mailService.sendOtpEmail.mockClear();

    const existingRes = await forgot('active@example.com');
    const unknownRes = await forgot('nobody@example.com');
    const bannedRes = await forgot('banned@example.com');

    expect(existingRes.status).toBe(200);
    expect(unknownRes.status).toBe(200);
    expect(bannedRes.status).toBe(200);
    expect(unknownRes.body).toEqual(existingRes.body);
    expect(bannedRes.body).toEqual(existingRes.body);
    expect(typeof existingRes.body.message).toBe('string');
    expect(JSON.stringify(existingRes.body)).not.toMatch(/\d{6}/);

    expect(mailService.sendOtpEmail).toHaveBeenCalledTimes(1);
    const mail = latestMail();
    expect(mail.to).toBe('active@example.com');
    expect(mail.purpose).toBe('reset');
    expect(mail.otp).toMatch(/^\d{6}$/);

    const activeReset = await PasswordReset.findOne({ email: 'active@example.com' }).lean();
    expect(activeReset).toBeTruthy();
    expect(activeReset.otpHash).toBe(hashOtp('active@example.com', mail.otp));
    expect(activeReset.otpHash).not.toBe(mail.otp);
    expect(activeReset.otp).toBeUndefined();
    expect(JSON.stringify(activeReset)).not.toContain(mail.otp);
    expect(await PasswordReset.countDocuments({ email: 'nobody@example.com' })).toBe(0);
    expect(await PasswordReset.countDocuments({ email: 'banned@example.com' })).toBe(0);
  });

  test('does not reveal or resend during the 60s cooldown', async () => {
    await register({ email: 'cooldown@example.com' });
    mailService.sendOtpEmail.mockClear();

    const first = await forgot('cooldown@example.com');
    const second = await forgot('cooldown@example.com');
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(second.body).toEqual(first.body);
    expect(mailService.sendOtpEmail).toHaveBeenCalledTimes(1);
  });
});

describe('POST /auth/reset-password', () => {
  test('resets the password, invalidates old password and old tokens, and is single-use', async () => {
    const created = await register({ email: 'reset@example.com' });
    expect(created.status).toBe(201);
    const oldToken = created.body.token;

    mailService.sendOtpEmail.mockClear();
    const forgotRes = await forgot('reset@example.com');
    expect(forgotRes.status).toBe(200);
    const resetOtp = latestMail().otp;

    const wrong = await reset('reset@example.com', '000000', 'NewStrong123');
    expect(wrong.status).toBe(400);
    expect(wrong.body.code).toBe('INVALID_OTP');

    const done = await reset('reset@example.com', resetOtp, 'NewStrong123');
    expect(done.status).toBe(200);
    expect(JSON.stringify(done.body)).not.toContain('NewStrong123');
    expect(await PasswordReset.countDocuments()).toBe(0);

    const stored = await User.findOne({ email: 'reset@example.com' }).select('+passwordHash').lean();
    expect(stored.passwordChangedAt).toBeInstanceOf(Date);

    const oldPassword = await login('reset@example.com', student.password);
    expect(oldPassword.status).toBe(401);
    expect(oldPassword.body.code).toBe('INVALID_CREDENTIALS');

    const newPassword = await login('reset@example.com', 'NewStrong123');
    expect(newPassword.status).toBe(200);
    expect(typeof newPassword.body.token).toBe('string');

    const oldTokenMe = await request(app).get(`${API}/auth/me`).set(bearer(oldToken));
    expect(oldTokenMe.status).toBe(401);
    expect(oldTokenMe.body.code).toBe('INVALID_TOKEN');

    const newTokenMe = await request(app)
      .get(`${API}/auth/me`)
      .set(bearer(newPassword.body.token));
    expect(newTokenMe.status).toBe(200);
    expect(newTokenMe.body.user.email).toBe('reset@example.com');

    const reused = await reset('reset@example.com', resetOtp, 'AnotherPass123');
    expect(reused.status).toBe(400);
    expect(reused.body.code).toBe('INVALID_OTP');
  });

  test('rejects banned users even if a reset record exists', async () => {
    const created = await register({ email: 'banned-reset@example.com' });
    expect(created.status).toBe(201);
    await User.updateOne({ email: 'banned-reset@example.com' }, { $set: { isBanned: true } });
    const otp = '123456';
    const now = new Date();
    await PasswordReset.create({
      email: 'banned-reset@example.com',
      otpHash: hashOtp('banned-reset@example.com', otp),
      otpExpiresAt: new Date(now.getTime() + 10 * 60 * 1000),
      expiresAt: new Date(now.getTime() + 15 * 60 * 1000),
      attempts: 0,
      resends: 0,
      lastSentAt: now,
    });

    const res = await reset('banned-reset@example.com', otp, 'NewStrong123');
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('ACCOUNT_BANNED');

    const stillOld = await User.findOne({ email: 'banned-reset@example.com' })
      .select('+passwordHash')
      .lean();
    expect(stillOld.passwordChangedAt).toBeUndefined();
  });

  test('expires reset codes and locks out after 5 wrong attempts', async () => {
    await register({ email: 'reset-expire@example.com' });
    mailService.sendOtpEmail.mockClear();
    await forgot('reset-expire@example.com');
    const expiredOtp = latestMail().otp;
    await PasswordReset.updateOne(
      { email: 'reset-expire@example.com' },
      { $set: { otpExpiresAt: new Date(Date.now() - 1000) } },
    );
    const expired = await reset('reset-expire@example.com', expiredOtp, 'NewStrong123');
    expect(expired.status).toBe(400);
    expect(expired.body.code).toBe('OTP_EXPIRED');
    expect(await PasswordReset.countDocuments({ email: 'reset-expire@example.com' })).toBe(0);

    await register({ email: 'reset-lock@example.com' });
    mailService.sendOtpEmail.mockClear();
    await forgot('reset-lock@example.com');
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const res = await reset('reset-lock@example.com', '000000', 'NewStrong123');
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('INVALID_OTP');
    }
    const fifth = await reset('reset-lock@example.com', '000000', 'NewStrong123');
    expect(fifth.status).toBe(429);
    expect(fifth.body.code).toBe('OTP_LOCKED');
    expect(await PasswordReset.countDocuments({ email: 'reset-lock@example.com' })).toBe(0);
  });

  test('accepts the password alias in reset-password', async () => {
    await register({ email: 'alias@example.com' });
    mailService.sendOtpEmail.mockClear();
    await forgot('alias@example.com');
    const otp = latestMail().otp;

    const res = await request(app)
      .post(`${API}/auth/reset-password`)
      .send({ email: 'alias@example.com', otp, password: 'AliasPass123' });

    expect(res.status).toBe(200);
    const loggedIn = await login('alias@example.com', 'AliasPass123');
    expect(loggedIn.status).toBe(200);
  });
});
