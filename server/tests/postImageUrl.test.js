const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Post = require('../src/models/Post');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

let seq = 0;
async function makeUser(overrides = {}) {
  seq += 1;
  const user = await User.create({ name: `Image User ${seq}`, email: `image${seq}@example.com`, passwordHash: 'not-a-real-hash', department: 'Computer Science & Engineering', year: 2, ...overrides });
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '1h' });
  return { user, token };
}
const auth = (token) => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => { await connectTestDb(); });
afterAll(async () => { await disconnectTestDb(); });
beforeEach(async () => { await clearTestDb(); });

describe('POST imageUrl', () => {
  test('accepts https imageUrl and rejects http, data, javascript and overlong values', async () => {
    const { token } = await makeUser();

    const valid = await request(app).post('/api/v1/posts').set(auth(token)).send({
      type: 'SELL', title: 'Phone with image', category: 'PHONE', ageYears: 1, condition: 'GOOD', description: 'A working phone image.', price: 1200, imageUrl: 'https://example.com/photo.jpg', contact: { phone: '9876543210' },
    });
    expect(valid.status).toBe(201);
    expect(valid.body.post.imageUrl).toBe('https://example.com/photo.jpg');

    const detail = await request(app).get(`/api/v1/posts/${valid.body.post._id}`).set(auth(token));
    expect(detail.status).toBe(200);
    expect(detail.body.post.imageUrl).toBe('https://example.com/photo.jpg');

    const stored = await Post.findById(valid.body.post._id).lean();
    expect(stored.imageUrl).toBe('https://example.com/photo.jpg');

    for (const imageUrl of ['http://example.com/a.jpg', 'data:image/png;base64,abc', 'javascript:alert(1)', `/local.jpg`, `https://example.com/${'a'.repeat(500)}`]) {
      const res = await request(app).post('/api/v1/posts').set(auth(token)).send({
        type: 'SELL', title: 'Invalid image post', category: 'PHONE', ageYears: 1, condition: 'GOOD', description: 'A phone with bad image.', price: 1000, imageUrl, contact: { phone: '9876543210' },
      });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(res.body.errors.map((issue) => issue.field)).toContain('imageUrl');
    }
  });

  test('old posts without imageUrl remain valid and summary/detail omit imageUrl', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();

    const post = await Post.create({
      type: 'SELL', title: 'Legacy phone', category: 'PHONE', ageYears: 1, condition: 'GOOD', description: 'A legacy phone post.', price: 800, contact: { phone: '9876543210' }, owner: owner.user._id, status: 'ACTIVE',
    });

    const feed = await request(app).get('/api/v1/posts').set(auth(viewer.token));
    expect(feed.status).toBe(200);
    expect(feed.body.items.find((item) => item._id === String(post._id)).imageUrl).toBeUndefined();

    const detail = await request(app).get(`/api/v1/posts/${post._id}`).set(auth(viewer.token));
    expect(detail.status).toBe(200);
    expect(detail.body.post.imageUrl).toBeUndefined();
  });

  test('unified and Lost & Found feeds preserve imageUrl but never expose post contact', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();

    const post = await Post.create({
      type: 'SELL', title: 'Unified image phone', category: 'PHONE', ageYears: 1, condition: 'GOOD', description: 'A unified image phone.', price: 900, imageUrl: 'https://example.com/phone.jpg', contact: { email: 'private@example.com' }, owner: owner.user._id, status: 'ACTIVE',
    });

    const unified = await request(app).get('/api/v1/feed').set(auth(viewer.token));
    const item = unified.body.items.find((entry) => entry.kind === 'POST' && entry._id === String(post._id));
    expect(item.imageUrl).toBe('https://example.com/phone.jpg');
    expect(JSON.stringify(item)).not.toContain('private@example.com');
    expect(JSON.stringify(item)).not.toContain('contact');
  });
});
