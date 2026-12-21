const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Post = require('../src/models/Post');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

const API = '/api/v1';

let seq = 0;

async function makeUser() {
  seq += 1;
  const user = await User.create({
    name: `Student ${seq}`,
    email: `student${seq}@example.com`,
    passwordHash: 'not-a-real-hash',
    department: 'Computer Science & Engineering',
    year: 2,
  });
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '1h' });
  return { user, token };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

async function seedPost(owner, spec = {}) {
  return Post.create({
    type: spec.type || 'SELL',
    title: spec.title || `Post ${seq}`,
    category: spec.category || 'PHONE',
    ...(spec.brand !== undefined ? { brand: spec.brand } : {}),
    ...(spec.model !== undefined ? { model: spec.model } : {}),
    ...(spec.price !== undefined ? { price: spec.price } : { price: 100 }),
    ageYears: spec.ageYears !== undefined ? spec.ageYears : 1,
    condition: spec.condition || 'GOOD',
    description: spec.description || 'Seeded post for filtering.',
    contact: { phone: '9876543210' },
    status: 'ACTIVE',
    owner: owner._id,
    createdAt: spec.createdAt || new Date(),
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

describe('GET /posts filters', () => {
  test('filters by type', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { type: 'SELL', title: 'Sell phone' });
    await seedPost(user, { type: 'REQUEST', title: 'Request laptop' });

    const res = await request(app).get(`${API}/posts?type=SELL`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.items.map((p) => p.title)).toEqual(['Sell phone']);
  });

  test('filters by category', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { category: 'PHONE', title: 'Phone post' });
    await seedPost(user, { category: 'LAPTOP', title: 'Laptop post' });

    const res = await request(app).get(`${API}/posts?category=LAPTOP`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.items.map((p) => p.title)).toEqual(['Laptop post']);
  });

  test('free=true selects price 0; free=false does not filter price', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { title: 'Free phone', price: 0 });
    await seedPost(user, { title: 'Paid phone', price: 100 });

    const free = await request(app).get(`${API}/posts?free=true`).set(auth(token));
    expect(free.status).toBe(200);
    expect(free.body.items.map((p) => p.title)).toEqual(['Free phone']);

    const notFree = await request(app).get(`${API}/posts?free=false`).set(auth(token));
    expect(notFree.status).toBe(200);
    expect(notFree.body.items).toHaveLength(2);
  });

  test('free-only filters work for both E-waste and Study sections without a FREE_ONLY type', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { title: 'Free charger', category: 'CHARGER', price: 0 });
    await seedPost(user, { title: 'Paid charger', category: 'CHARGER', price: 100 });
    await seedPost(user, { title: 'Free study book', category: 'BOOKS', price: 0 });
    await seedPost(user, { title: 'Paid study book', category: 'BOOKS', price: 100 });

    const electronics = await request(app)
      .get(`${API}/posts?free=true&section=ELECTRONICS`)
      .set(auth(token));
    expect(electronics.status).toBe(200);
    expect(electronics.body.items.map((post) => post.title)).toEqual(['Free charger']);

    const study = await request(app)
      .get(`${API}/posts?free=true&section=STUDY`)
      .set(auth(token));
    expect(study.status).toBe(200);
    expect(study.body.items.map((post) => post.title)).toEqual(['Free study book']);

    const invalidType = await request(app).get(`${API}/posts?type=FREE_ONLY`).set(auth(token));
    expect(invalidType.status).toBe(400);
    expect(invalidType.body.errors.map((issue) => issue.field)).toContain('type');
  });

  test('search matches title, brand and model case-insensitively', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { title: 'Redmi phone', brand: 'Xiaomi' });
    await seedPost(user, { title: 'Dell laptop', brand: 'Dell' });
    await seedPost(user, { title: 'Other', model: 'Anker 20W' });

    const res = await request(app).get(`${API}/posts?q=redmi`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.items.map((p) => p.title)).toEqual(['Redmi phone']);

    const brandRes = await request(app).get(`${API}/posts?q=anker`).set(auth(token));
    expect(brandRes.status).toBe(200);
    expect(brandRes.body.items.map((p) => p.title)).toEqual(['Other']);
  });

  test('search treats regex characters literally', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { title: 'An.*', description: 'Literal regex dot star' });
    await seedPost(user, { title: 'Another thing', description: 'Just an ordinary item' });
    await seedPost(user, { title: 'Phone (refurb)', description: 'With parenthesis' });

    const dotStar = await request(app).get(`${API}/posts?q=An.*`).set(auth(token));
    expect(dotStar.status).toBe(200);
    expect(dotStar.body.items.map((p) => p.title)).toEqual(['An.*']);

    const paren = await request(app).get(`${API}/posts?q=(`).set(auth(token));
    expect(paren.status).toBe(200);
    expect(paren.body.items.map((p) => p.title)).toEqual(['Phone (refurb)']);
  });

  test('combines type, category, free and search conditions', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { title: 'Free phone', category: 'PHONE', price: 0 });
    await seedPost(user, { title: 'Paid phone', category: 'PHONE', price: 100 });
    await seedPost(user, { title: 'Free laptop', category: 'LAPTOP', price: 0 });
    await seedPost(user, { title: 'Free phone laptop', category: 'LAPTOP', price: 0 });

    const res = await request(app).get(`${API}/posts?type=SELL&category=PHONE&free=true&q=phone`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.items.map((p) => p.title)).toEqual(['Free phone']);
  });

  test('rejects invalid and repeated filter params', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { title: 'Post' });

    const cases = [
      ['type=GIFT', 'type'],
      ['category=FRIDGE', 'category'],
      ['free=maybe', 'free'],
      ['q=abc&q=def', 'q'],
      ['type=SELL&type=REQUEST', 'type'],
    ];
    for (const [query, field] of cases) {
      const res = await request(app).get(`${API}/posts?${query}`).set(auth(token));
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(res.body.errors.map((e) => e.field)).toContain(field);
    }
  });

  test('blank q is ignored', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { title: 'Post', price: 100 });
    const res = await request(app).get(`${API}/posts?q=%20`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
  });

  test('filters combine with cursor pagination without duplicates', async () => {
    const { user, token } = await makeUser();
    await seedPost(user, { title: 'Free phone one', category: 'PHONE', price: 0, createdAt: new Date(Date.now() - 4000) });
    await seedPost(user, { title: 'Paid phone one', category: 'PHONE', price: 100, createdAt: new Date(Date.now() - 3000) });
    await seedPost(user, { title: 'Free phone two', category: 'PHONE', price: 0, createdAt: new Date(Date.now() - 2000) });
    await seedPost(user, { title: 'Free laptop', category: 'LAPTOP', price: 0, createdAt: new Date(Date.now() - 1000) });

    const query = { type: 'SELL', category: 'PHONE', free: 'true', limit: 1 };
    const seen = [];
    let cursor;
    do {
      const res = await request(app).get(`${API}/posts`).query({ ...query, ...(cursor ? { cursor } : {}) }).set(auth(token));
      expect(res.status).toBe(200);
      seen.push(...res.body.items.map((p) => p.title));
      cursor = res.body.nextCursor || undefined;
    } while (cursor);

    expect(seen).toEqual(['Free phone two', 'Free phone one']);
    expect(new Set(seen).size).toBe(seen.length);
  });
});
