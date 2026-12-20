const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const User = require('../src/models/User');
const PendingSignup = require('../src/models/PendingSignup');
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

function verifyOtp(email, otp) {
  return request(app).post(`${API}/auth/register/verify`).send({ email, otp });
}

function latestMail() {
  const calls = mailService.sendOtpEmail.mock.calls;
  return calls.length ? calls[calls.length - 1][0] : null;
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

describe('signup OTP verification rules', () => {
  test('rejects an expired OTP and removes the pending record', async () => {
    await requestOtp({ email: 'expired-otp@example.com' });
    const otp = latestMail().otp;
    await PendingSignup.updateOne(
      { email: 'expired-otp@example.com' },
      { $set: { otpExpiresAt: new Date(Date.now() - 1000) } },
    );

    const res = await verifyOtp('expired-otp@example.com', otp);
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('OTP_EXPIRED');
    expect(await PendingSignup.countDocuments()).toBe(0);
    expect(await User.countDocuments()).toBe(0);
  });

  test('increments attempts atomically and deletes the record after 5 wrong attempts', async () => {
    await requestOtp({ email: 'lockout@example.com' });
    const otp = latestMail().otp;

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const res = await verifyOtp('lockout@example.com', '000000');
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('INVALID_OTP');
      const pending = await PendingSignup.findOne({ email: 'lockout@example.com' }).lean();
      expect(pending.attempts).toBe(attempt);
    }

    const fifth = await verifyOtp('lockout@example.com', '000000');
    expect(fifth.status).toBe(429);
    expect(fifth.body.code).toBe('OTP_LOCKED');
    expect(await PendingSignup.countDocuments()).toBe(0);

    const afterLockout = await verifyOtp('lockout@example.com', otp);
    expect(afterLockout.status).not.toBe(201);
    expect(await User.countDocuments()).toBe(0);
  });

  test('allows the correct OTP after 4 wrong attempts', async () => {
    await requestOtp({ email: 'four-wrong@example.com' });
    const otp = latestMail().otp;

    for (let attempt = 0; attempt < 4; attempt += 1) {
      const res = await verifyOtp('four-wrong@example.com', '000000');
      expect(res.status).toBe(400);
    }

    const res = await verifyOtp('four-wrong@example.com', otp);
    expect(res.status).toBe(201);
    expect(await User.countDocuments()).toBe(1);
    expect(await PendingSignup.countDocuments()).toBe(0);
  });

  test('parallel verify requests produce exactly one account', async () => {
    await requestOtp({ email: 'parallel@example.com' });
    const otp = latestMail().otp;

    const results = await Promise.all([
      verifyOtp('parallel@example.com', otp),
      verifyOtp('parallel@example.com', otp),
    ]);
    const statuses = results.map((res) => res.status).sort((a, b) => a - b);
    expect(statuses).toEqual([201, 400]);
    expect(await User.countDocuments({ email: 'parallel@example.com' })).toBe(1);
    expect(await PendingSignup.countDocuments()).toBe(0);
  });

  test('handles E11000 on verify when the email was registered meanwhile', async () => {
    await requestOtp({ email: 'race@example.com' });
    const otp = latestMail().otp;
    const passwordHash = await bcrypt.hash('AnotherPass123', 10);
    await User.create({
      name: 'Another Student',
      email: 'race@example.com',
      passwordHash,
      department: 'Information Technology',
      year: 1,
    });

    const res = await verifyOtp('race@example.com', otp);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('EMAIL_ALREADY_EXISTS');
    expect(await User.countDocuments({ email: 'race@example.com' })).toBe(1);
    expect(await PendingSignup.countDocuments()).toBe(0);
  });

  test('does not fail the request when sending mail rejects', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      mailService.sendOtpEmail.mockImplementationOnce(() => Promise.reject(new Error('down')));
      const res = await requestOtp({ email: 'mail-down@example.com' });
      expect(res.status).toBe(200);
      await new Promise((resolve) => setImmediate(resolve));
      expect(errorSpy).toHaveBeenCalled();
      expect(await PendingSignup.countDocuments({ email: 'mail-down@example.com' })).toBe(1);
    } finally {
      errorSpy.mockRestore();
    }
  });
});
