const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Post = require('../src/models/Post');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

const API = '/api/v1';

let seq = 0;

async function makeUser(overrides = {}) {
  seq += 1;
  const user = await User.create({
    name: `Student ${seq}`,
    email: `student${seq}@example.com`,
    passwordHash: 'not-a-real-hash',
    department: 'Computer Science & Engineering',
    year: 2,
    ...overrides,
  });
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '1h' });
  return { user, token };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

async function seedPost(owner, spec = {}) {
  return Post.create({
    type: spec.type || 'SELL',
    title: spec.title || 'Redmi Note 10',
    category: spec.category || 'PHONE',
    ...(spec.brand !== undefined ? { brand: spec.brand } : {}),
    ...(spec.model !== undefined ? { model: spec.model } : {}),
    ...(spec.price !== undefined ? { price: spec.price } : { price: 100 }),
    ageYears: spec.ageYears !== undefined ? spec.ageYears : 1,
    condition: spec.condition || 'GOOD',
    description: spec.description || 'Seeded post for detail.',
    contact: spec.contact || { instagram: 'user.one', email: 'owner@example.com', phone: '9876543210' },
    status: spec.status || 'ACTIVE',
    owner: owner._id,
    ...(spec.doneAt ? { doneAt: spec.doneAt } : {}),
    ...(typeof spec.finalPrice === 'number' ? { finalPrice: spec.finalPrice } : {}),
    ...(spec.counterparty ? { counterparty: spec.counterparty } : {}),
    createdAt: new Date(),
  });
}

beforeAll(async () => {
  await connectTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

beforeEach(async () => {
  await clearTestDb();
});

describe('GET /posts/:id', () => {
  test('requires authentication', async () => {
    const res = await request(app).get(`${API}/posts/000000000000000000000000`);
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_REQUIRED');
  });

  test('rejects malformed ids with 400 VALIDATION_ERROR', async () => {
    const { token } = await makeUser();
    const res = await request(app).get(`${API}/posts/not-an-id`).set(auth(token));
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors.map((e) => e.field)).toContain('id');
  });

  test('returns 404 for a nonexistent id', async () => {
    const { token } = await makeUser();
    const id = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`${API}/posts/${id}`).set(auth(token));
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('POST_NOT_FOUND');
  });

  test('returns an ACTIVE post with full contact and a safe owner to any logged-in user', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();
    const post = await seedPost(owner.user, {});

    const res = await request(app).get(`${API}/posts/${post._id}`).set(auth(viewer.token));
    expect(res.status).toBe(200);
    expect(res.body.post).toMatchObject({
      _id: String(post._id),
      type: 'SELL',
      title: 'Redmi Note 10',
      status: 'ACTIVE',
      contact: {
        instagram: 'user.one',
        email: 'owner@example.com',
        phone: '9876543210',
      },
      owner: {
        _id: String(owner.user._id),
        name: owner.user.name,
        department: owner.user.department,
        year: owner.user.year,
      },
    });
    expect(res.body.post.owner).not.toHaveProperty('email');
    expect(res.body.post.owner).not.toHaveProperty('passwordHash');
    expect(res.body.post.doneAt).toBeUndefined();
    expect(res.body.post.finalPrice).toBeUndefined();
    expect(res.body.post.counterparty).toBeUndefined();
  });

  test('hides REMOVED posts from students but shows them to admin', async () => {
    const owner = await makeUser();
    const student = await makeUser();
    const admin = await makeUser({ role: 'ADMIN' });
    const post = await seedPost(owner.user, { status: 'REMOVED' });

    const studentRes = await request(app).get(`${API}/posts/${post._id}`).set(auth(student.token));
    expect(studentRes.status).toBe(404);
    expect(studentRes.body.code).toBe('POST_NOT_FOUND');

    const adminRes = await request(app).get(`${API}/posts/${post._id}`).set(auth(admin.token));
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.post.status).toBe('REMOVED');
  });

  test('shows DONE posts to owner, counterparty and admin, not to others', async () => {
    const owner = await makeUser();
    const counterparty = await makeUser();
    const other = await makeUser();
    const admin = await makeUser({ role: 'ADMIN' });
    const doneAt = new Date();
    const post = await seedPost(owner.user, {
      status: 'DONE',
      doneAt,
      finalPrice: 50,
      counterparty: counterparty.user._id,
    });

    const ownerRes = await request(app).get(`${API}/posts/${post._id}`).set(auth(owner.token));
    expect(ownerRes.status).toBe(200);
    expect(ownerRes.body.post).toMatchObject({ status: 'DONE', finalPrice: 50, doneAt: doneAt.toISOString() });
    expect(ownerRes.body.post.counterparty).toEqual({
      _id: String(counterparty.user._id),
      name: counterparty.user.name,
    });
    expect(JSON.stringify(ownerRes.body.post)).not.toContain(counterparty.user.email);

    const counterpartyRes = await request(app).get(`${API}/posts/${post._id}`).set(auth(counterparty.token));
    expect(counterpartyRes.status).toBe(200);

    const otherRes = await request(app).get(`${API}/posts/${post._id}`).set(auth(other.token));
    expect(otherRes.status).toBe(404);
    expect(otherRes.body.code).toBe('POST_NOT_FOUND');

    const adminRes = await request(app).get(`${API}/posts/${post._id}`).set(auth(admin.token));
    expect(adminRes.status).toBe(200);
  });
});
