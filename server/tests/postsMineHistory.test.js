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
    title: spec.title || `Post ${seq}`,
    category: spec.category || 'PHONE',
    ageYears: 1,
    condition: 'GOOD',
    description: 'Seeded post for history tests.',
    price: spec.price ?? 1000,
    contact: { phone: '9876543210', email: 'owner-contact@example.com' },
    status: spec.status || 'ACTIVE',
    owner: owner._id,
    ...(spec.counterparty ? { counterparty: spec.counterparty } : {}),
    ...(spec.doneAt ? { doneAt: spec.doneAt } : {}),
    ...(typeof spec.finalPrice === 'number' ? { finalPrice: spec.finalPrice } : {}),
    ...(spec.createdAt ? { createdAt: spec.createdAt } : {}),
  });
}

function fieldsOf(res) {
  return (res.body.errors || []).map((e) => e.field);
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

describe('GET /posts/mine', () => {
  test('requires authentication', async () => {
    const res = await request(app).get(`${API}/posts/mine`);
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_REQUIRED');
  });

  test('returns an empty list with a null cursor for a new user', async () => {
    const { token } = await makeUser();
    const res = await request(app).get(`${API}/posts/mine`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [], nextCursor: null });
  });

  test('returns only my ACTIVE and DONE posts, newest first, without contact values', async () => {
    const me = await makeUser();
    const other = await makeUser();
    const tag = await makeUser({ name: 'Tagged Student', email: 'tagged.hidden@example.com' });
    const base = Date.now() - 60_000;

    const oldActive = await seedPost(me.user, { title: 'Old active', createdAt: new Date(base + 1000) });
    await seedPost(me.user, { title: 'Removed', status: 'REMOVED', createdAt: new Date(base + 2000) });
    const done = await seedPost(me.user, {
      title: 'Done deal',
      status: 'DONE',
      doneAt: new Date(base + 2500),
      finalPrice: 750,
      counterparty: tag.user._id,
      createdAt: new Date(base + 2500),
    });
    await seedPost(me.user, { title: 'Newest active', createdAt: new Date(base + 3000) });
    await seedPost(other.user, { title: 'Someone else', createdAt: new Date(base + 4000) });

    const res = await request(app).get(`${API}/posts/mine`).set(auth(me.token));
    expect(res.status).toBe(200);
    expect(res.body.items.map((p) => p.title)).toEqual(['Newest active', 'Done deal', 'Old active']);
    expect(res.body.nextCursor).toBeNull();

    const byTitle = Object.fromEntries(res.body.items.map((p) => [p.title, p]));
    expect(byTitle['Old active'].status).toBe('ACTIVE');
    expect(byTitle['Newest active'].status).toBe('ACTIVE');
    expect(byTitle['Done deal'].status).toBe('DONE');
    expect(byTitle['Newest active'].finalPrice).toBeUndefined();

    expect(byTitle['Done deal']).toMatchObject({
      finalPrice: 750,
      doneAt: new Date(base + 2500).toISOString(),
      counterparty: { _id: String(tag.user._id), name: 'Tagged Student' },
    });
    expect(String(byTitle['Old active']._id)).toBe(String(oldActive._id));
    expect(String(byTitle['Done deal']._id)).toBe(String(done._id));

    for (const item of res.body.items) {
      expect(item.contact).toBeUndefined();
      expect(item.contactMethods).toEqual(['email', 'phone']);
    }
    const raw = JSON.stringify(res.body);
    expect(raw).not.toContain('9876543210');
    expect(raw).not.toContain('owner-contact@example.com');
    expect(raw).not.toContain('tagged.hidden@example.com');
    expect(raw).not.toContain('passwordHash');
    expect(raw).not.toContain(me.user.email);
  });

  test('paginates with the createdAt + _id cursor and no duplicates across ties', async () => {
    const { user, token } = await makeUser();
    const tie = new Date(Date.now() - 30_000);
    const specs = [
      { createdAt: new Date(tie.getTime() + 3000) },
      ...Array.from({ length: 4 }, () => ({ createdAt: tie })),
      { createdAt: new Date(tie.getTime() - 3000) },
    ];
    const created = [];
    for (const spec of specs) {
      created.push(await seedPost(user, spec));
    }
    const expected = [...created]
      .sort((a, b) => b.createdAt - a.createdAt || (String(b._id) < String(a._id) ? -1 : 1))
      .map((p) => String(p._id));

    for (const limit of [1, 2, 3]) {
      const seen = [];
      let cursor;
      let guard = 0;
      do {
        const res = await request(app)
          .get(`${API}/posts/mine`)
          .query({ limit, ...(cursor ? { cursor } : {}) })
          .set(auth(token));
        expect(res.status).toBe(200);
        seen.push(...res.body.items.map((p) => String(p._id)));
        cursor = res.body.nextCursor || undefined;
        guard += 1;
      } while (cursor && guard < 30);
      expect(seen).toEqual(expected);
      expect(new Set(seen).size).toBe(seen.length);
    }
  });

  test('rejects bad limit and cursor params', async () => {
    const { token } = await makeUser();
    for (const limit of ['0', '31', 'abc', '-1', '1.5']) {
      const res = await request(app).get(`${API}/posts/mine`).query({ limit }).set(auth(token));
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(fieldsOf(res)).toContain('limit');
    }
    const badCursor = await request(app).get(`${API}/posts/mine`).query({ cursor: 'abc' }).set(auth(token));
    expect(badCursor.status).toBe(400);
    expect(fieldsOf(badCursor)).toContain('cursor');
  });
});

describe('GET /users/me/history', () => {
  test('requires authentication', async () => {
    const res = await request(app).get(`${API}/users/me/history?tab=bought`);
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_REQUIRED');
  });

  test('rejects missing, invalid, repeated or requests tabs', async () => {
    const { token } = await makeUser();
    const badQueries = [
      ['', 'tab'],
      ['tab=invalid', 'tab'],
      ['tab=requests', 'tab'],
      ['tab=bought&tab=sold', 'tab'],
    ];
    for (const [query, field] of badQueries) {
      const res = await request(app).get(`${API}/users/me/history${query ? `?${query}` : ''}`).set(auth(token));
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(fieldsOf(res)).toContain(field);
    }
    const okRes = await request(app).get(`${API}/users/me/history?tab=bought`).set(auth(token));
    expect(okRes.status).toBe(200);
    expect(okRes.body).toEqual({ items: [], nextCursor: null });
  });

  test('puts DONE deals in the right tabs for SELL and REQUEST, and shows no emails', async () => {
    const a = await makeUser({ name: 'Alpha Student', email: 'alpha.student@example.com' });
    const b = await makeUser({ name: 'Beta Student', email: 'beta.student@example.com' });
    const c = await makeUser({ name: 'Gamma Student', email: 'gamma.student@example.com' });
    const base = Date.now() - 120_000;
    const t = (ms) => new Date(base + ms);

    const p1 = await seedPost(a.user, {
      type: 'SELL', title: 'Sell A to B', status: 'DONE', counterparty: b.user._id,
      finalPrice: 500, doneAt: t(1000), createdAt: t(1000),
    });
    await seedPost(b.user, {
      type: 'SELL', title: 'Sell B to A', status: 'DONE', counterparty: a.user._id,
      finalPrice: 300, doneAt: t(2000), createdAt: t(2000),
    });
    const p3 = await seedPost(a.user, {
      type: 'REQUEST', title: 'Request A from B', status: 'DONE', counterparty: b.user._id,
      finalPrice: 0, doneAt: t(3000), createdAt: t(3000),
    });
    await seedPost(b.user, {
      type: 'REQUEST', title: 'Request B from A', status: 'DONE', counterparty: a.user._id,
      finalPrice: 100, doneAt: t(4000), createdAt: t(4000),
    });
    const p5 = await seedPost(a.user, {
      type: 'SELL', title: 'Sell A untagged', status: 'DONE',
      finalPrice: 70, doneAt: t(5000), createdAt: t(5000),
    });
    await seedPost(a.user, {
      type: 'REQUEST', title: 'Request A untagged', status: 'DONE',
      finalPrice: 0, doneAt: t(6000), createdAt: t(6000),
    });
    // Not DONE / not dated: never in history.
    await seedPost(a.user, { type: 'SELL', title: 'Active A', status: 'ACTIVE', counterparty: b.user._id });
    await seedPost(a.user, { type: 'SELL', title: 'Done A without doneAt', status: 'DONE', counterparty: b.user._id });
    await seedPost(c.user, {
      type: 'SELL', title: 'Sell C to A', status: 'DONE', counterparty: a.user._id,
      finalPrice: 20, doneAt: t(7000), createdAt: t(7000),
    });

    async function titles(token, tab) {
      const res = await request(app).get(`${API}/users/me/history`).query({ tab }).set(auth(token));
      expect(res.status).toBe(200);
      return res.body.items.map((p) => p.title);
    }

    // A: seller in SELLs (p1, p5), buyer in REQUESTs (p3, p6), seller in REQUEST p4, buyer in C's SELL.
    expect(await titles(a.token, 'sold')).toEqual(['Sell A untagged', 'Request B from A', 'Sell A to B']);
    expect(await titles(a.token, 'bought')).toEqual([
      'Sell C to A',
      'Request A untagged',
      'Request A from B',
      'Sell B to A',
    ]);
    expect(await titles(a.token, 'fulfilled')).toEqual(['Request B from A']);

    // B: seller in SELLs (p2), buyer in SELL p1, seller in REQUEST p3, buyer in REQUEST p4.
    expect(await titles(b.token, 'sold')).toEqual(['Request A from B', 'Sell B to A']);
    expect(await titles(b.token, 'bought')).toEqual(['Request B from A', 'Sell A to B']);
    expect(await titles(b.token, 'fulfilled')).toEqual(['Request A from B']);

    for (const tab of ['bought', 'sold', 'fulfilled']) {
      expect(await titles(c.token, tab)).toEqual(tab === 'sold' ? ['Sell C to A'] : []);
    }

    const soldA = await request(app).get(`${API}/users/me/history`).query({ tab: 'sold', limit: 30 }).set(auth(a.token));
    const boughtA = await request(app).get(`${API}/users/me/history`).query({ tab: 'bought', limit: 30 }).set(auth(a.token));
    const soldById = Object.fromEntries(soldA.body.items.map((p) => [String(p._id), p]));
    const boughtById = Object.fromEntries(boughtA.body.items.map((p) => [String(p._id), p]));
    expect(Object.keys(soldById[p1._id.toString()]).sort()).toEqual(
      ['_id', 'category', 'counterparty', 'doneAt', 'finalPrice', 'title', 'type'],
    );
    expect(soldById[p1._id.toString()].finalPrice).toBe(500);
    expect(soldById[p1._id.toString()].doneAt).toBe(t(1000).toISOString());
    expect(soldById[p1._id.toString()].counterparty).toEqual({
      _id: String(b.user._id),
      name: 'Beta Student',
    });
    expect(boughtById[p3._id.toString()].finalPrice).toBe(0);
    expect(boughtById[p3._id.toString()].counterparty).toEqual({
      _id: String(b.user._id),
      name: 'Beta Student',
    });
    expect(soldById[p5._id.toString()].counterparty).toBeNull();
    expect(soldById[p5._id.toString()].finalPrice).toBe(70);

    const raw = JSON.stringify([soldA.body, boughtA.body]);
    expect(raw).not.toContain('@example.com');
    expect(raw).not.toContain('alpha.student@example.com');
    expect(raw).not.toContain('beta.student@example.com');
    expect(raw).not.toContain('passwordHash');
  });

  test('paginates history by doneAt desc with _id tie-break and default limit 12', async () => {
    const owner = await makeUser();
    const buyer = await makeUser();
    const tie = new Date(Date.now() - 40_000);
    const created = [];
    const specs = [
      { doneAt: new Date(tie.getTime() + 5000) },
      { doneAt: new Date(tie.getTime() + 4000) },
      ...Array.from({ length: 4 }, () => ({ doneAt: tie })),
      { doneAt: new Date(tie.getTime() - 5000) },
    ];
    for (const spec of specs) {
      created.push(
        await seedPost(owner.user, {
          type: 'SELL',
          status: 'DONE',
          counterparty: buyer.user._id,
          finalPrice: 10,
          doneAt: spec.doneAt,
        }),
      );
    }
    const expected = [...created]
      .sort((a, b) => b.doneAt - a.doneAt || (String(b._id) < String(a._id) ? -1 : 1))
      .map((p) => String(p._id));

    for (const limit of [1, 2, 3]) {
      const seen = [];
      let cursor;
      let guard = 0;
      do {
        const res = await request(app)
          .get(`${API}/users/me/history`)
          .query({ tab: 'bought', limit, ...(cursor ? { cursor } : {}) })
          .set(auth(buyer.token));
        expect(res.status).toBe(200);
        seen.push(...res.body.items.map((p) => String(p._id)));
        cursor = res.body.nextCursor || undefined;
        guard += 1;
      } while (cursor && guard < 30);
      expect(seen).toEqual(expected);
      expect(new Set(seen).size).toBe(seen.length);
    }

    // Default limit 12 and max 30 behave like the feed.
    await seedPost(owner.user, { type: 'SELL', status: 'DONE', counterparty: buyer.user._id, finalPrice: 5, doneAt: new Date() });
    const def = await request(app).get(`${API}/users/me/history?tab=bought`).set(auth(buyer.token));
    expect(def.body.items).toHaveLength(8);
    const max = await request(app).get(`${API}/users/me/history?tab=bought&limit=30`).set(auth(buyer.token));
    expect(max.status).toBe(200);
    const tooBig = await request(app).get(`${API}/users/me/history?tab=bought&limit=31`).set(auth(buyer.token));
    expect(tooBig.status).toBe(400);
    expect(fieldsOf(tooBig)).toContain('limit');
    const badCursor = await request(app)
      .get(`${API}/users/me/history?tab=bought&cursor=abc`)
      .set(auth(buyer.token));
    expect(badCursor.status).toBe(400);
    expect(fieldsOf(badCursor)).toContain('cursor');
  });
});
