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
    description: 'Seeded post for stats tests.',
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

const statsUrl = `${API}/users/me/stats`;
const historyUrl = (tab) => `${API}/users/me/history?tab=${tab}&limit=30`;

beforeAll(async () => {
  await connectTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

beforeEach(async () => {
  await clearTestDb();
});

describe('GET /users/me/stats', () => {
  test('requires authentication', async () => {
    const res = await request(app).get(statsUrl);
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_REQUIRED');
  });

  test('returns zeros and an empty category map for a new user', async () => {
    const { token } = await makeUser();
    const res = await request(app).get(statsUrl).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      totalPosts: 0,
      doneDeals: 0,
      bought: 0,
      sold: 0,
      fulfilled: 0,
      earned: 0,
      doneByCategory: {},
    });
    expect(JSON.stringify(res.body)).not.toContain('@example.com');
  });

  test('counts my posts, DONE deals and earnings by role, with category counts', async () => {
    const a = await makeUser({ email: 'alpha.stats@example.com' });
    const b = await makeUser({ email: 'beta.stats@example.com' });
    const c = await makeUser({ email: 'gamma.stats@example.com' });
    const base = Date.now() - 120_000;
    const t = (ms) => new Date(base + ms);

    // Owned posts that are not DONE deals.
    await seedPost(a.user, { type: 'SELL', category: 'PHONE', status: 'ACTIVE', title: 'Active sell' });
    await seedPost(a.user, { type: 'REQUEST', category: 'LAPTOP', status: 'ACTIVE', title: 'Active request' });
    await seedPost(a.user, {
      type: 'SELL', category: 'BATTERY', status: 'REMOVED', title: 'Removed',
      doneAt: t(500), finalPrice: 999,
    });

    // DONE deals involving A.
    const sellAtoB = await seedPost(a.user, {
      type: 'SELL', category: 'PHONE', status: 'DONE', counterparty: b.user._id,
      price: 1000, finalPrice: 500, doneAt: t(1000), title: 'Sell A to B',
    });
    const sellBtoA = await seedPost(b.user, {
      type: 'SELL', category: 'LAPTOP', status: 'DONE', counterparty: a.user._id,
      price: 1200, finalPrice: 300, doneAt: t(2000), title: 'Sell B to A',
    });
    const reqAfromB = await seedPost(a.user, {
      type: 'REQUEST', category: 'CHARGER', status: 'DONE', counterparty: b.user._id,
      price: 500, finalPrice: 40, doneAt: t(3000), title: 'Request A from B',
    });
    const reqBfromA = await seedPost(b.user, {
      type: 'REQUEST', category: 'TABLET', status: 'DONE', counterparty: a.user._id,
      price: 5000, finalPrice: 100, doneAt: t(4000), title: 'Request B from A',
    });
    await seedPost(a.user, {
      type: 'SELL', category: 'EARPHONES', status: 'DONE',
      price: 800, finalPrice: 0, doneAt: t(5000), title: 'Free sell A',
    });
    await seedPost(a.user, {
      type: 'SELL', category: 'PHONE', status: 'DONE',
      price: 250, doneAt: t(6000), title: 'Sell A without finalPrice',
    });
    await seedPost(a.user, {
      type: 'REQUEST', category: 'OTHER', status: 'DONE',
      price: 100, finalPrice: 0, doneAt: t(7000), title: 'Request A untagged',
    });

    // Owned DONE post without doneAt: counts in totalPosts, never in deal stats.
    await seedPost(a.user, {
      type: 'SELL', category: 'BATTERY', status: 'DONE',
      price: 900, finalPrice: 999, title: 'Done without doneAt',
    });
    // Somebody else's deal.
    await seedPost(c.user, {
      type: 'SELL', category: 'PHONE', status: 'DONE', counterparty: b.user._id,
      price: 2000, finalPrice: 2000, doneAt: t(8000), title: 'Unrelated sell',
    });

    const res = await request(app).get(statsUrl).set(auth(a.token));
    expect(res.status).toBe(200);
    expect(Object.keys(res.body).sort()).toEqual([
      'bought', 'doneByCategory', 'doneDeals', 'earned', 'fulfilled', 'sold', 'totalPosts',
    ]);
    expect(res.body).toEqual({
      totalPosts: 8,
      doneDeals: 7,
      bought: 3,
      sold: 4,
      fulfilled: 1,
      earned: 750,
      doneByCategory: {
        PHONE: 2,
        LAPTOP: 1,
        CHARGER: 1,
        TABLET: 1,
        EARPHONES: 1,
        OTHER: 1,
      },
    });
    expect(Object.values(res.body.doneByCategory).reduce((sum, n) => sum + n, 0)).toBe(
      res.body.doneDeals,
    );

    // The counters match the history tabs the user can browse.
    const [boughtRes, soldRes, fulfilledRes] = await Promise.all([
      request(app).get(historyUrl('bought')).set(auth(a.token)),
      request(app).get(historyUrl('sold')).set(auth(a.token)),
      request(app).get(historyUrl('fulfilled')).set(auth(a.token)),
    ]);
    const boughtIds = boughtRes.body.items.map((p) => String(p._id));
    const soldIds = soldRes.body.items.map((p) => String(p._id));
    const fulfilledIds = fulfilledRes.body.items.map((p) => String(p._id));

    expect(boughtIds).toHaveLength(res.body.bought);
    expect(soldIds).toHaveLength(res.body.sold);
    expect(fulfilledIds).toHaveLength(res.body.fulfilled);
    expect(new Set(fulfilledIds)).toEqual(new Set([String(reqBfromA._id)]));
    // fulfilled is a subset of sold (REQUESTs where I am the counterparty).
    expect(fulfilledIds.every((id) => soldIds.includes(id))).toBe(true);
    // bought and sold never overlap for normal deals (owner and counterparty differ).
    expect(boughtIds.filter((id) => soldIds.includes(id))).toEqual([]);
    // doneDeals is every unique deal once, not bought + sold + fulfilled.
    expect(boughtIds.length + soldIds.length).toBe(res.body.doneDeals);
    expect(new Set([...boughtIds, ...soldIds, ...fulfilledIds]).size).toBe(res.body.doneDeals);
    expect(boughtIds).toEqual(
      expect.arrayContaining([String(sellBtoA._id), String(reqAfromB._id)]),
    );
    expect(soldIds).toEqual(expect.arrayContaining([String(sellAtoB._id)]));

    const raw = JSON.stringify(res.body);
    expect(raw).not.toContain('alpha.stats@example.com');
    expect(raw).not.toContain('9876543210');
    expect(raw).not.toContain('owner-contact@example.com');
    expect(raw).not.toContain('passwordHash');
  });

  test('doneDeals counts each deal once even when it appears in both sold and fulfilled', async () => {
    const me = await makeUser();
    const other = await makeUser();
    const doneAt = new Date(Date.now() - 10_000);

    // A fulfilled REQUEST where I am the counterparty: appears in sold and fulfilled.
    await seedPost(other.user, {
      type: 'REQUEST', category: 'LAPTOP', status: 'DONE', counterparty: me.user._id,
      price: 3000, finalPrice: 0, doneAt, title: 'Fulfilled request',
    });

    const first = await request(app).get(statsUrl).set(auth(me.token));
    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({
      totalPosts: 0,
      doneDeals: 1,
      bought: 0,
      sold: 1,
      fulfilled: 1,
      earned: 0,
      doneByCategory: { LAPTOP: 1 },
    });
    expect(Object.values(first.body.doneByCategory).reduce((sum, n) => sum + n, 0)).toBe(
      first.body.doneDeals,
    );

    // Defensive: even if a legacy post has me as both owner and counterparty
    // (the Done flow rejects self-tagging), the post document is counted once.
    await seedPost(me.user, {
      type: 'SELL', category: 'PHONE', status: 'DONE', counterparty: me.user._id,
      price: 800, finalPrice: 400, doneAt: new Date(doneAt.getTime() + 1000), title: 'Self-tagged',
    });

    const second = await request(app).get(statsUrl).set(auth(me.token));
    expect(second.status).toBe(200);
    expect(second.body.doneDeals).toBe(2);
    expect(second.body.earned).toBe(400);
    expect(second.body.doneByCategory).toEqual({ LAPTOP: 1, PHONE: 1 });
    expect(Object.values(second.body.doneByCategory).reduce((sum, n) => sum + n, 0)).toBe(
      second.body.doneDeals,
    );
  });
});
