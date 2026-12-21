const { describe, test, expect, beforeAll, afterAll, beforeEach, afterEach } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const app = require('../src/app');
const env = require('../src/config/env');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

jest.mock('../src/config/env', () => ({
  ...jest.requireActual('../src/config/env'),
  imgbbApiKey: 'test-imgbb-key',
  imgbbExpirationSeconds: 2419200,
}));

const API = '/api/v1';
const originalFetch = global.fetch;
let sequence = 0;

async function makeUser() {
  sequence += 1;
  const user = await User.create({
    name: `Upload Student ${sequence}`,
    email: `upload.student.${sequence}@example.com`,
    passwordHash: 'not-a-real-hash',
    department: 'Computer Science & Engineering',
    year: 2,
  });
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
  return token;
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });
const dataUrl = (bytes = Buffer.from('small test image'), mime = 'image/jpeg') =>
  `data:${mime};base64,${bytes.toString('base64')}`;

beforeAll(async () => {
  await connectTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

beforeEach(async () => {
  await clearTestDb();
});

afterEach(() => {
  global.fetch = originalFetch;
});

describe('POST /uploads/image', () => {
  test('requires authentication', async () => {
    const response = await request(app).post(`${API}/uploads/image`).send({ image: dataUrl() });
    expect(response.status).toBe(401);
  });

  test('returns 503 when ImgBB is not configured', async () => {
    const token = await makeUser();
    const configuredKey = env.imgbbApiKey;
    env.imgbbApiKey = '';
    global.fetch = jest.fn();
    try {
      const response = await request(app)
        .post(`${API}/uploads/image`)
        .set(auth(token))
        .send({ image: dataUrl() });
      expect(response.status).toBe(503);
      expect(response.body.code).toBe('UPLOADS_NOT_CONFIGURED');
      expect(global.fetch).not.toHaveBeenCalled();
    } finally {
      env.imgbbApiKey = configuredKey;
    }
  });

  test('validates image data URLs and rejects unsupported formats', async () => {
    const token = await makeUser();
    global.fetch = jest.fn();

    const response = await request(app)
      .post(`${API}/uploads/image`)
      .set(auth(token))
      .send({ image: dataUrl(Buffer.from('gif'), 'image/gif') });

    expect(response.status).toBe(400);
    expect(response.body.errors.map((error) => error.field)).toContain('image');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('rejects decoded images larger than 1.5 MB before contacting ImgBB', async () => {
    const token = await makeUser();
    global.fetch = jest.fn();

    const response = await request(app)
      .post(`${API}/uploads/image`)
      .set(auth(token))
      .send({ image: dataUrl(Buffer.alloc(1_500_001)) });

    expect(response.status).toBe(400);
    expect(response.body.errors.map((error) => error.message)).toContain('Image must be 1.5 MB or smaller');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('accepts a request larger than the global 100 KB limit and sends URL-encoded ImgBB fields', async () => {
    const token = await makeUser();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: { url: 'https://i.ibb.co/example/re-circle.jpg' } }),
    });

    const response = await request(app)
      .post(`${API}/uploads/image`)
      .set(auth(token))
      .send({ image: dataUrl(Buffer.alloc(120_000)) });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ url: 'https://i.ibb.co/example/re-circle.jpg' });
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, options] = global.fetch.mock.calls[0];
    const parsedUrl = new URL(url);
    expect(parsedUrl.origin + parsedUrl.pathname).toBe('https://api.imgbb.com/1/upload');
    expect(parsedUrl.searchParams.get('key')).toBe('test-imgbb-key');
    expect(parsedUrl.searchParams.get('expiration')).toBe('2419200');
    expect(options.method).toBe('POST');
    expect(options.headers['Content-Type']).toBe('application/x-www-form-urlencoded');
    const fields = new URLSearchParams(options.body);
    expect(fields.get('image')).toBe(Buffer.alloc(120_000).toString('base64'));
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  test('maps ImgBB/network failures to a generic 502', async () => {
    const token = await makeUser();
    global.fetch = jest.fn().mockRejectedValue(new Error('private upstream details'));

    const response = await request(app)
      .post(`${API}/uploads/image`)
      .set(auth(token))
      .send({ image: dataUrl() });

    expect(response.status).toBe(502);
    expect(response.body.message).toBe('Image host could not be reached');
    expect(JSON.stringify(response.body)).not.toContain('private upstream details');
  });
});
