const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const User = require('../src/models/User');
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

function verifyOtp(email, otp) {
  return request(app).post(`${API}/auth/register/verify`).send({ email, otp });
}

function latestMail() {
  const calls = mailService.sendOtpEmail.mock.calls;
  return calls.length ? calls[calls.length - 1][0] : null;
}

async function register(overrides = {}) {
  const requested = await requestOtp(overrides);
  if (requested.status !== 200) return requested;
  const mail = latestMail();
  return verifyOtp(mail.to, mail.otp);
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

describe('POST /auth/register (disabled)', () => {
  test('returns 410 and creates nothing', async () => {
    const res = await request(app)
      .post(`${API}/auth/register`)
      .send({ ...student, email: 'legacy@example.com' });

    expect(res.status).toBe(410);
    expect(res.body.code).toBe('REGISTER_GONE');
    expect(await User.countDocuments()).toBe(0);
    expect(await PendingSignup.countDocuments()).toBe(0);
    expect(mailService.sendOtpEmail).not.toHaveBeenCalled();
  });
});

describe('POST /auth/register/request-otp + /register/verify', () => {
  test('hashes the OTP and password, sends only via mail, and creates a user on verify', async () => {
    const res = await requestOtp({ email: 'Student@Gmail.COM', role: 'ADMIN', isBanned: true });

    expect(res.status).toBe(200);
    expect(typeof res.body.message).toBe('string');
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    expect(await User.countDocuments()).toBe(0);

    expect(mailService.sendOtpEmail).toHaveBeenCalledTimes(1);
    const mail = latestMail();
    expect(mail.to).toBe('student@gmail.com');
    expect(mail.otp).toMatch(/^\d{6}$/);
    expect(mail.purpose).toBe('signup');
    expect(JSON.stringify(res.body)).not.toContain(mail.otp);

    const pending = await PendingSignup.findOne({ email: 'student@gmail.com' }).lean();
    expect(pending).toBeTruthy();
    expect(pending.otp).toBeUndefined();
    expect(pending.otpHash).not.toBe(mail.otp);
    expect(pending.otpHash).toBe(hashOtp('student@gmail.com', mail.otp));
    expect(pending.otpExpiresAt.getTime() - pending.lastSentAt.getTime()).toBe(10 * 60 * 1000);
    expect(pending.expiresAt.getTime() - pending.lastSentAt.getTime()).toBe(15 * 60 * 1000);
    expect(pending.attempts).toBe(0);
    expect(pending.resends).toBe(0);
    expect(pending.payload.passwordHash).not.toBe(student.password);
    expect(bcrypt.getRounds(pending.payload.passwordHash)).toBe(10);
    await expect(bcrypt.compare(student.password, pending.payload.passwordHash)).resolves.toBe(true);
    expect(pending.payload.role).toBeUndefined();
    expect(pending.payload.isBanned).toBeUndefined();

    const verified = await verifyOtp('student@gmail.com', mail.otp);
    expect(verified.status).toBe(201);
    expect(typeof verified.body.token).toBe('string');
    expect(verified.body.user).toMatchObject({
      name: student.name,
      email: 'student@gmail.com',
      department: student.department,
      year: 2,
      role: 'STUDENT',
      isBanned: false,
    });
    expect(verified.body.user.passwordHash).toBeUndefined();
    expect(await PendingSignup.countDocuments()).toBe(0);
    expect(await User.countDocuments()).toBe(1);
  });

  test('ignores client-supplied role/isBanned and stores optional fields after verify', async () => {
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

    for (let index = 0; index < invalidCases.length; index += 1) {
      const item = invalidCases[index];
      const overrides =
        item.field === 'email' ? item.overrides : { email: `invalid${index}@example.com`, ...item.overrides };
      const res = await requestOtp(overrides);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(res.body.message).toBe('Validation failed');
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(res.body.errors.map((issue) => issue.field)).toContain(item.field);
    }

    expect(await PendingSignup.countDocuments()).toBe(0);
    expect(await User.countDocuments()).toBe(0);
    expect(mailService.sendOtpEmail).not.toHaveBeenCalled();

    const maxLength = await register({
      email: 'max@example.com',
      password: 'a'.repeat(72),
    });
    expect(maxLength.status).toBe(201);
  });

  test('rejects a case-insensitive duplicate email with 409 without sending an OTP', async () => {
    const first = await register();
    expect(first.status).toBe(201);
    mailService.sendOtpEmail.mockClear();

    const second = await requestOtp({ email: 'ASHA@Example.com' });
    expect(second.status).toBe(409);
    expect(second.body.code).toBe('EMAIL_ALREADY_EXISTS');
    expect(second.body.errors).toEqual([
      { field: 'email', message: 'An account with this email already exists' },
    ]);
    expect(mailService.sendOtpEmail).not.toHaveBeenCalled();
    expect(await User.countDocuments()).toBe(1);
  });

  test('enforces ALLOWED_EMAIL_DOMAINS when set (case-insensitive exact domain)', async () => {
    app.locals.allowedEmailDomains = ['example.com', 'campus.edu'];

    const allowed = await register({ email: 'New.Student@CAMPUS.EDU' });
    expect(allowed.status).toBe(201);
    expect(allowed.body.user.email).toBe('new.student@campus.edu');

    mailService.sendOtpEmail.mockClear();
    const denied = await requestOtp({ email: 'someone@other.com' });
    expect(denied.status).toBe(400);
    expect(denied.body.code).toBe('EMAIL_DOMAIN_NOT_ALLOWED');
    expect(denied.body.errors).toEqual([
      { field: 'email', message: 'Email domain is not allowed' },
    ]);
    expect(await PendingSignup.countDocuments()).toBe(0);
    expect(mailService.sendOtpEmail).not.toHaveBeenCalled();

    const lookalike = await requestOtp({ email: 'someone@notexample.com' });
    expect(lookalike.status).toBe(400);
    expect(lookalike.body.code).toBe('EMAIL_DOMAIN_NOT_ALLOWED');
    expect(await User.countDocuments()).toBe(1);
  });
});
