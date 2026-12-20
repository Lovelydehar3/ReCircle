const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const app = require('../src/app');
const PendingSignup = require('../src/models/PendingSignup');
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

function resend(email) {
  return request(app).post(`${API}/auth/register/resend-otp`).send({ email });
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

describe('POST /auth/register/resend-otp', () => {
  test('enforces the 60 second cooldown and rotates the stored hash on resend', async () => {
    await requestOtp({ email: 'resend@example.com' });
    expect(mailService.sendOtpEmail).toHaveBeenCalledTimes(1);

    const tooSoon = await resend('resend@example.com');
    expect(tooSoon.status).toBe(429);
    expect(tooSoon.body.code).toBe('OTP_RESEND_COOLDOWN');
    expect(mailService.sendOtpEmail).toHaveBeenCalledTimes(1);

    await PendingSignup.updateOne(
      { email: 'resend@example.com' },
      { $set: { lastSentAt: new Date(Date.now() - 61 * 1000) } },
    );

    const ok = await resend('resend@example.com');
    expect(ok.status).toBe(200);
    expect(typeof ok.body.message).toBe('string');
    expect(mailService.sendOtpEmail).toHaveBeenCalledTimes(2);
    const mail = latestMail();
    expect(mail.otp).toMatch(/^\d{6}$/);

    const pending = await PendingSignup.findOne({ email: 'resend@example.com' }).lean();
    expect(pending.resends).toBe(1);
    expect(pending.attempts).toBe(0);
    expect(pending.otpHash).toBe(hashOtp('resend@example.com', mail.otp));
    expect(JSON.stringify(ok.body)).not.toContain(mail.otp);
  });

  test('allows at most 5 resends, then returns a distinct 429', async () => {
    await requestOtp({ email: 'max-resend@example.com' });
    const initialMails = mailService.sendOtpEmail.mock.calls.length;

    await PendingSignup.updateOne(
      { email: 'max-resend@example.com' },
      {
        $set: {
          resends: 4,
          lastSentAt: new Date(Date.now() - 61 * 1000),
        },
      },
    );
    const fifthResend = await resend('max-resend@example.com');
    expect(fifthResend.status).toBe(200);
    expect(mailService.sendOtpEmail).toHaveBeenCalledTimes(initialMails + 1);

    const pending = await PendingSignup.findOne({ email: 'max-resend@example.com' }).lean();
    expect(pending.resends).toBe(5);

    await PendingSignup.updateOne(
      { email: 'max-resend@example.com' },
      { $set: { lastSentAt: new Date(Date.now() - 61 * 1000) } },
    );
    const blocked = await resend('max-resend@example.com');
    expect(blocked.status).toBe(429);
    expect(blocked.body.code).toBe('OTP_RESEND_LIMIT_REACHED');
    expect(mailService.sendOtpEmail).toHaveBeenCalledTimes(initialMails + 1);
  });

  test('returns 404 when there is no pending signup for the email', async () => {
    const res = await resend('missing@example.com');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('PENDING_SIGNUP_NOT_FOUND');
  });
});
