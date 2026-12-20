const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Post = require('../src/models/Post');
const { encodeCursor } = require('../src/validators/post.validator');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

const API = '/api/v1';
const HOUR = 60 * 60 * 1000;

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

const validSell = (overrides = {}) => ({
  type: 'SELL',
  title: 'Redmi Note 10',
  category: 'PHONE',
  brand: 'Xiaomi',
  model: 'Note 10',
  ageYears: 2,
  condition: 'GOOD',
  description: 'Works well, small scratch on the back.',
  price: 6500,
  contact: { instagram: '@asha.v' },
  ...overrides,
});

const validRequest = (overrides = {}) => ({
  type: 'REQUEST',
  title: 'Need a laptop charger',
  category: 'CHARGER',
  description: 'Looking for a 65W Type-C charger for my laptop.',
  price: 0,
  contact: { phone: '9876543210' },
  ...overrides,
});

function post(token, body) {
  return request(app).post(`${API}/posts`).set(auth(token)).send(body);
}

function fieldsOf(res) {
  return (res.body.errors || []).map((e) => e.field);
}

// Inserts posts directly (bypasses limits) with explicit createdAt values.
async function seedPosts(owner, specs) {
  const docs = specs.map((spec, index) => ({
    type: 'SELL',
    title: `Seed ${index}`,
    category: 'PHONE',
    ageYears: 1,
    condition: 'GOOD',
    description: 'Seeded post for testing.',
    price: 100,
    contact: { phone: '9123456780', email: 'secret-owner@example.com' },
    owner: owner._id,
    status: 'ACTIVE',
    ...spec,
  }));
  return Post.insertMany(docs);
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

describe('POST /posts', () => {
  test('requires authentication', async () => {
    const res = await request(app).post(`${API}/posts`).send(validSell());
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_REQUIRED');
  });

  test('creates a SELL post and returns a safe summary', async () => {
    const { user, token } = await makeUser();
    const res = await post(token, validSell());

    expect(res.status).toBe(201);
    expect(res.body.post).toMatchObject({
      type: 'SELL',
      title: 'Redmi Note 10',
      price: 6500,
      status: 'ACTIVE',
      images: [],
      contactMethods: ['instagram'],
      owner: { _id: String(user._id), name: user.name, department: user.department, year: 2 },
    });
    expect(res.body.post.contact).toBeUndefined();
    const raw = JSON.stringify(res.body);
    expect(raw).not.toContain('asha.v');
    expect(raw).not.toContain(user.email);
    expect(raw).not.toContain('passwordHash');

    const stored = await Post.findById(res.body.post._id).lean();
    expect(stored.contact).toEqual({ instagram: 'asha.v' });
    expect(String(stored.owner)).toBe(String(user._id));
  });

  test('accepts price 0 for SELL (free) and REQUEST (open budget)', async () => {
    const { token } = await makeUser();
    const free = await post(token, validSell({ price: 0 }));
    const open = await post(token, validRequest({ price: 0 }));
    expect(free.status).toBe(201);
    expect(free.body.post.price).toBe(0);
    expect(open.status).toBe(201);
    expect(open.body.post.price).toBe(0);
  });

  test('rejects negative and too-large prices', async () => {
    const { token } = await makeUser();
    for (const price of [-1, -0.5, 200001]) {
      const res = await post(token, validSell({ price }));
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(fieldsOf(res)).toContain('price');
    }
    const missing = await post(token, validSell({ price: undefined }));
    expect(missing.status).toBe(400);
    expect(fieldsOf(missing)).toContain('price');
    const asString = await post(token, validSell({ price: '100' }));
    expect(asString.status).toBe(400);
  });

  test('SELL requires ageYears and condition; REQUEST does not', async () => {
    const { token } = await makeUser();
    const sell = await post(token, validSell({ ageYears: undefined, condition: undefined }));
    expect(sell.status).toBe(400);
    expect(fieldsOf(sell)).toEqual(expect.arrayContaining(['ageYears', 'condition']));

    const request1 = await post(token, validRequest());
    expect(request1.status).toBe(201);
    const withOptional = await post(token, validRequest({ ageYears: 3, condition: 'FAIR' }));
    expect(withOptional.status).toBe(201);
    expect(withOptional.body.post).toMatchObject({ ageYears: 3, condition: 'FAIR' });
  });

  test('validates field ranges and enums', async () => {
    const { token } = await makeUser();
    const cases = [
      [{ title: 'ab' }, 'title'],
      [{ title: 'x'.repeat(81) }, 'title'],
      [{ description: 'too short' }, 'description'],
      [{ description: 'x'.repeat(1001) }, 'description'],
      [{ category: 'FRIDGE' }, 'category'],
      [{ type: 'GIFT' }, 'type'],
      [{ ageYears: 21 }, 'ageYears'],
      [{ ageYears: -1 }, 'ageYears'],
      [{ condition: 'BROKEN' }, 'condition'],
      [{ brand: 'b'.repeat(41) }, 'brand'],
      [{ model: 'm'.repeat(61) }, 'model'],
    ];
    for (const [override, field] of cases) {
      const res = await post(token, validSell(override));
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(fieldsOf(res)).toContain(field);
    }
  });

  test('requires at least one contact method', async () => {
    const { token } = await makeUser();
    for (const contact of [undefined, {}, { instagram: '   ', email: '', phone: '  ' }, { instagram: '@' }]) {
      const res = await post(token, validSell({ contact }));
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(fieldsOf(res)).toContain('contact');
    }
  });

  test('validates contact formats and strips a leading @ from Instagram', async () => {
    const { token } = await makeUser();
    const badPhone = await post(token, validSell({ contact: { phone: '1234567890' } }));
    expect(badPhone.status).toBe(400);
    expect(fieldsOf(badPhone)).toContain('contact.phone');
    const badEmail = await post(token, validSell({ contact: { email: 'not-an-email' } }));
    expect(fieldsOf(badEmail)).toContain('contact.email');
    const badInsta = await post(token, validSell({ contact: { instagram: 'bad handle!' } }));
    expect(fieldsOf(badInsta)).toContain('contact.instagram');

    const ok = await post(
      token,
      validSell({ contact: { instagram: '@Asha_V.1', email: 'ASHA@Example.com', phone: '9876543210' } }),
    );
    expect(ok.status).toBe(201);
    expect(ok.body.post.contactMethods).toEqual(['instagram', 'email', 'phone']);
    const stored = await Post.findById(ok.body.post._id).lean();
    expect(stored.contact).toEqual({ instagram: 'Asha_V.1', email: 'asha@example.com', phone: '9876543210' });
  });

  test('omits whitespace-only optional fields', async () => {
    const { token } = await makeUser();
    const res = await post(token, validSell({ brand: '   ', model: '\t' }));
    expect(res.status).toBe(201);
    const stored = await Post.findById(res.body.post._id).lean();
    expect(stored.brand).toBeUndefined();
    expect(stored.model).toBeUndefined();
  });

  test('ignores injected status, owner, images, counterparty and done fields', async () => {
    const { user, token } = await makeUser();
    const other = await makeUser();
    const res = await post(
      token,
      validSell({
        status: 'DONE',
        owner: String(other.user._id),
        images: [{ url: 'https://evil.example/x.png', publicId: 'x' }],
        counterparty: String(other.user._id),
        finalPrice: 1,
        doneAt: new Date().toISOString(),
        _id: new mongoose.Types.ObjectId().toString(),
      }),
    );
    expect(res.status).toBe(201);
    const stored = await Post.findById(res.body.post._id).lean();
    expect(stored.status).toBe('ACTIVE');
    expect(String(stored.owner)).toBe(String(user._id));
    expect(stored.images).toEqual([]);
    expect(stored.counterparty).toBeUndefined();
    expect(stored.finalPrice).toBeUndefined();
    expect(stored.doneAt).toBeUndefined();
  });

  test('blocks banned users and tokens of deleted users', async () => {
    const banned = await makeUser({ isBanned: true });
    const bannedRes = await post(banned.token, validSell());
    expect(bannedRes.status).toBe(403);
    expect(bannedRes.body.code).toBe('ACCOUNT_BANNED');

    const gone = await makeUser();
    await User.deleteOne({ _id: gone.user._id });
    const goneRes = await post(gone.token, validSell());
    expect(goneRes.status).toBe(401);
    expect(goneRes.body.code).toBe('INVALID_TOKEN');

    const feedRes = await request(app).get(`${API}/posts`).set(auth(banned.token));
    expect(feedRes.status).toBe(403);
    expect(await Post.countDocuments({})).toBe(0);
  });

  test('rejects malformed JSON bodies with 400', async () => {
    const { token } = await makeUser();
    const res = await request(app)
      .post(`${API}/posts`)
      .set(auth(token))
      .set('Content-Type', 'application/json')
      .send('{"title": ');
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_JSON');
  });

  test('enforces 20 posts per rolling 24 hours (distinct code)', async () => {
    const { user, token } = await makeUser();
    // 20 posts in the last 24h, all DONE so the ACTIVE cap is not what trips.
    await seedPosts(
      user,
      Array.from({ length: 20 }, (_v, i) => ({ status: 'DONE', createdAt: new Date(Date.now() - (i + 1) * 60 * 1000) })),
    );
    const res = await post(token, validSell());
    expect(res.status).toBe(429);
    expect(res.body.code).toBe('DAILY_POST_LIMIT_REACHED');
  });

  test('posts older than 24 hours do not count towards the daily limit', async () => {
    const { user, token } = await makeUser();
    await seedPosts(
      user,
      Array.from({ length: 20 }, (_v, i) => ({ status: 'DONE', createdAt: new Date(Date.now() - 25 * HOUR - i * 1000) })),
    );
    const res = await post(token, validSell());
    expect(res.status).toBe(201);
  });

  test('enforces 30 ACTIVE posts (distinct code) and frees a slot when one is not active', async () => {
    const { user, token } = await makeUser();
    const old = (i) => new Date(Date.now() - 48 * HOUR - i * 1000);
    await seedPosts(user, Array.from({ length: 30 }, (_v, i) => ({ createdAt: old(i) })));

    const blocked = await post(token, validSell());
    expect(blocked.status).toBe(429);
    expect(blocked.body.code).toBe('ACTIVE_POST_LIMIT_REACHED');

    await Post.updateOne({ owner: user._id }, { status: 'DONE' });
    const allowed = await post(token, validSell());
    expect(allowed.status).toBe(201);
  });

  test('limits are per user', async () => {
    const a = await makeUser();
    const b = await makeUser();
    await seedPosts(a.user, Array.from({ length: 30 }, (_v, i) => ({ createdAt: new Date(Date.now() - 48 * HOUR - i * 1000) })));
    const res = await post(b.token, validSell());
    expect(res.status).toBe(201);
  });
});

describe('GET /posts', () => {
  test('requires authentication', async () => {
    const res = await request(app).get(`${API}/posts`);
    expect(res.status).toBe(401);
  });

  test('returns an empty feed with a null cursor', async () => {
    const { token } = await makeUser();
    const res = await request(app).get(`${API}/posts`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [], nextCursor: null });
  });

  test('returns only ACTIVE posts, newest first', async () => {
    const { user, token } = await makeUser();
    const t = Date.now();
    await seedPosts(user, [
      { title: 'oldest', createdAt: new Date(t - 3000) },
      { title: 'done', status: 'DONE', createdAt: new Date(t - 2500) },
      { title: 'removed', status: 'REMOVED', createdAt: new Date(t - 2200) },
      { title: 'middle', createdAt: new Date(t - 2000) },
      { title: 'newest', createdAt: new Date(t - 1000) },
    ]);
    const res = await request(app).get(`${API}/posts`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.items.map((p) => p.title)).toEqual(['newest', 'middle', 'oldest']);
    expect(res.body.nextCursor).toBeNull();
  });

  test('never exposes contact values, emails or password hashes', async () => {
    const { user, token } = await makeUser();
    await seedPosts(user, [{ createdAt: new Date() }]);
    const res = await request(app).get(`${API}/posts`).set(auth(token));
    expect(res.status).toBe(200);
    const [item] = res.body.items;
    expect(item.contact).toBeUndefined();
    expect(item.contactMethods).toEqual(['email', 'phone']);
    expect(Object.keys(item.owner).sort()).toEqual(['_id', 'department', 'name', 'year']);
    const raw = JSON.stringify(res.body);
    expect(raw).not.toContain('9123456780');
    expect(raw).not.toContain('secret-owner@example.com');
    expect(raw).not.toContain(user.email);
    expect(raw).not.toContain('passwordHash');
  });

  test('uses default limit 12 and caps at 30', async () => {
    const { user, token } = await makeUser();
    const t = Date.now();
    await seedPosts(user, Array.from({ length: 35 }, (_v, i) => ({ createdAt: new Date(t - i * 1000) })));

    const def = await request(app).get(`${API}/posts`).set(auth(token));
    expect(def.body.items).toHaveLength(12);
    expect(def.body.nextCursor).toEqual(expect.any(String));

    const max = await request(app).get(`${API}/posts?limit=30`).set(auth(token));
    expect(max.status).toBe(200);
    expect(max.body.items).toHaveLength(30);
  });

  test('returns a null cursor exactly at the end of the feed', async () => {
    const { user, token } = await makeUser();
    const t = Date.now();
    await seedPosts(user, Array.from({ length: 3 }, (_v, i) => ({ createdAt: new Date(t - i * 1000) })));
    const exact = await request(app).get(`${API}/posts?limit=3`).set(auth(token));
    expect(exact.body.items).toHaveLength(3);
    expect(exact.body.nextCursor).toBeNull();

    const short = await request(app).get(`${API}/posts?limit=2`).set(auth(token));
    expect(short.body.items).toHaveLength(2);
    const next = await request(app)
      .get(`${API}/posts`)
      .query({ limit: 2, cursor: short.body.nextCursor })
      .set(auth(token));
    expect(next.body.items).toHaveLength(1);
    expect(next.body.nextCursor).toBeNull();
  });

  test('paginates across equal timestamps with no gaps or duplicates', async () => {
    const { user, token } = await makeUser();
    const tie = new Date(Date.now() - 10 * 1000);
    const specs = [
      { createdAt: new Date(tie.getTime() + 5000) },
      { createdAt: new Date(tie.getTime() + 4000) },
      ...Array.from({ length: 9 }, () => ({ createdAt: tie })),
      { createdAt: new Date(tie.getTime() - 4000) },
      { createdAt: new Date(tie.getTime() - 5000) },
    ];
    const created = await seedPosts(user, specs);
    const expectedOrder = [...created]
      .sort((a, b) => b.createdAt - a.createdAt || (String(b._id) < String(a._id) ? -1 : 1))
      .map((p) => String(p._id));

    // Page sizes 1..5 so the page boundary lands inside the tied group in different places.
    for (const limit of [1, 2, 3, 4, 5]) {
      const seen = [];
      let cursor;
      let guard = 0;
      do {
        const res = await request(app)
          .get(`${API}/posts`)
          .query({ limit, ...(cursor ? { cursor } : {}) })
          .set(auth(token));
        expect(res.status).toBe(200);
        seen.push(...res.body.items.map((p) => p._id));
        cursor = res.body.nextCursor || undefined;
        guard += 1;
      } while (cursor && guard < 50);

      expect(new Set(seen).size).toBe(seen.length);
      expect(seen).toEqual(expectedOrder);
    }
  });

  test('rejects bad limits with 400 VALIDATION_ERROR', async () => {
    const { token } = await makeUser();
    for (const limit of ['0', '31', 'abc', '-1', '1.5', '']) {
      const res = await request(app).get(`${API}/posts`).query({ limit }).set(auth(token));
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(fieldsOf(res)).toContain('limit');
    }
    const repeated = await request(app).get(`${API}/posts?limit=1&limit=2`).set(auth(token));
    expect(repeated.status).toBe(400);
  });

  test('rejects bad or tampered cursors with 400 VALIDATION_ERROR', async () => {
    const { token } = await makeUser();
    const id = new mongoose.Types.ObjectId().toString();
    const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
    const good = encodeCursor(new Date(), id);
    const bad = [
      'abc',
      '!!!!',
      good.slice(0, -4),
      `${good}x`,
      b64('not-a-cursor'),
      b64(`2024-13-45T00:00:00.000Z_${id}`),
      b64(`2024-02-31T00:00:00.000Z_${id}`),
      b64(`2024-01-01T00:00:00.000Z_nothex`),
      b64(`2024-01-01T00:00:00.000Z_${id}_extra`),
      b64(`2024-01-01_${id}`),
      b64(`{"$gt":""}`),
      'x'.repeat(500),
    ];
    for (const cursor of bad) {
      const res = await request(app).get(`${API}/posts`).query({ cursor }).set(auth(token));
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(fieldsOf(res)).toContain('cursor');
    }
    // Repeated cursor params arrive as an array and are rejected.
    const repeated = await request(app).get(`${API}/posts?cursor=a&cursor=b`).set(auth(token));
    expect(repeated.status).toBe(400);
    // Express's simple query parser never builds objects, so operator-style keys are plain, ignored keys.
    const operatorKey = await request(app).get(`${API}/posts?cursor[$gt]=1`).set(auth(token));
    expect(operatorKey.status).toBe(200);
  });

  test('ignores unknown filter params', async () => {
    const { user, token } = await makeUser();
    await seedPosts(user, [{ price: 100, createdAt: new Date() }]);
    const res = await request(app).get(`${API}/posts?foo=bar&unknown=1`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
  });
});
