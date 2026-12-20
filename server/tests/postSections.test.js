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
  const user = await User.create({ name: `Section User ${seq}`, email: `section${seq}@example.com`, passwordHash: 'not-a-real-hash', department: 'Computer Science & Engineering', year: 2, ...overrides });
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '1h' });
  return { user, token };
}
const auth = (token) => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => { await connectTestDb(); });
afterAll(async () => { await disconnectTestDb(); });
beforeEach(async () => { await clearTestDb(); });

describe('Post section derived by category', () => {
  test('electronics feed excludes study categories and study feed excludes electronics', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();

    await Post.create({ type: 'SELL', title: 'Laptop', category: 'LAPTOP', description: 'Working laptop post.', price: 1000, contact: { phone: '9876543210' }, owner: owner.user._id, status: 'ACTIVE', ageYears: 1, condition: 'GOOD' });
    await Post.create({ type: 'SELL', title: 'Maths Book', category: 'BOOKS', subject: 'Mathematics', semester: 'Semester 3', description: 'Second hand book.', price: 200, contact: { phone: '9876543210' }, owner: owner.user._id, status: 'ACTIVE' });

    const electronics = await request(app).get('/api/v1/posts?section=ELECTRONICS').set(auth(viewer.token));
    expect(electronics.status).toBe(200);
    expect(electronics.body.items.map((item) => item.title)).toContain('Laptop');
    expect(electronics.body.items.map((item) => item.title)).not.toContain('Maths Book');

    const study = await request(app).get('/api/v1/posts?section=STUDY').set(auth(viewer.token));
    expect(study.status).toBe(200);
    expect(study.body.items.map((item) => item.title)).toContain('Maths Book');
    expect(study.body.items.map((item) => item.title)).not.toContain('Laptop');
  });

  test('client section mismatch is rejected and category mismatch cannot leak cross-section', async () => {
    const { token } = await makeUser();

    const mismatch = await request(app).post('/api/v1/posts').set(auth(token)).send({
      type: 'SELL', title: 'Mismatch post', category: 'BOOKS', section: 'ELECTRONICS', description: 'Study category mismatch.', price: 100, contact: { phone: '9876543210' },
    });
    expect(mismatch.status).toBe(400);
    expect(mismatch.body.errors.map((issue) => issue.field)).toContain('section');

    const validStudy = await request(app).post('/api/v1/posts').set(auth(token)).send({
      type: 'REQUEST', title: 'Valid notes', category: 'PYQ', section: 'STUDY', subject: 'DSA', semester: 'Semester 3', paperYear: '2024', description: 'Previous year question paper.', price: 50, contact: { phone: '9876543210' },
    });
    expect(validStudy.status).toBe(201);
    expect(validStudy.body.post.subject).toBe('DSA');
  });

  test('optional detail fields validate but old posts remain valid without them', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();

    const legacy = await Post.create({ type: 'SELL', title: 'Legacy phone', category: 'PHONE', description: 'Legacy post without optional details.', price: 500, contact: { phone: '9876543210' }, owner: owner.user._id, status: 'ACTIVE', ageYears: 1, condition: 'GOOD' });
    const legacyDetail = await request(app).get(`/api/v1/posts/${legacy._id}`).set(auth(viewer.token));
    expect(legacyDetail.status).toBe(200);
    for (const field of ['subject', 'semester', 'paperYear', 'pickupPlace', 'usageAge', 'accessories', 'hasBill', 'negotiable']) {
      expect(legacyDetail.body.post[field]).toBeUndefined();
    }

    const { token } = await makeUser();
    const invalid = await request(app).post('/api/v1/posts').set(auth(token)).send({
      type: 'SELL', title: 'Too many details', category: 'PHONE', description: 'Post with invalid optional fields.', price: 500, pickupPlace: 'p'.repeat(81), usageAge: 'u'.repeat(41), accessories: 'a'.repeat(121), subject: 's'.repeat(61), contact: { phone: '9876543210' },
    });
    expect(invalid.status).toBe(400);
  });
});
