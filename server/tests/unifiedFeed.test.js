const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Post = require('../src/models/Post');
const LostFoundPost = require('../src/models/LostFoundPost');
const TeamPost = require('../src/models/TeamPost');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

const API = '/api/v1/feed';
let seq = 0;

async function makeUser(overrides = {}) {
  seq += 1;
  const user = await User.create({ name: `Student ${seq}`, email: `student${seq}@example.com`, passwordHash: 'not-a-real-hash', department: 'Computer Science & Engineering', year: 2, ...overrides });
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '1h' });
  return { user, token };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });
const dateOnly = () => new Date().toISOString().slice(0, 10);

beforeAll(async () => { await connectTestDb(); });
afterAll(async () => { await disconnectTestDb(); });
beforeEach(async () => { await clearTestDb(); });

describe('GET /api/v1/feed unified feed', () => {
  test('requires auth and mixes ACTIVE POST, LOST_FOUND and TEAM summaries newest first', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();
    const base = Date.now() - 100000;

    const post = await Post.create({ type: 'SELL', title: 'Phone for sale', category: 'PHONE', description: 'Working phone.', price: 1000, contact: { phone: '9876543210' }, owner: owner.user._id, status: 'ACTIVE', ageYears: 1, condition: 'GOOD', createdAt: new Date(base + 1000) });
    const lost = await LostFoundPost.create({ kind: 'LOST', category: 'ELECTRONICS', itemName: 'Lost earbuds', place: 'Library', eventDate: dateOnly(), contact: 'private@example.com', owner: owner.user._id, status: 'ACTIVE', createdAt: new Date(base + 3000) });
    const team = await TeamPost.create({ hackathonName: 'Campus React Hack', eventDate: dateOnly(), skillsNeeded: ['React', 'Node.js'], spotsNeeded: 2, genderPref: 'ANY', mode: 'ONLINE', owner: owner.user._id, status: 'ACTIVE', createdAt: new Date(base + 2000) });

    await Post.create({ type: 'SELL', title: 'Removed phone', category: 'PHONE', description: 'Removed item.', price: 1, contact: { email: 'removed@example.com' }, owner: owner.user._id, status: 'REMOVED', createdAt: new Date(base + 9000) });
    await LostFoundPost.create({ kind: 'FOUND', category: 'OTHER', itemName: 'Done bottle', place: 'Gate', eventDate: dateOnly(), contact: 'done@example.com', owner: owner.user._id, status: 'DONE', createdAt: new Date(base + 8000) });
    await TeamPost.create({ hackathonName: 'Done team', eventDate: dateOnly(), skillsNeeded: ['React'], spotsNeeded: 1, mode: 'ONLINE', owner: owner.user._id, status: 'DONE', createdAt: new Date(base + 7000) });

    const unauth = await request(app).get(API);
    expect(unauth.status).toBe(401);

    const res = await request(app).get(API).set(auth(viewer.token));
    expect(res.status).toBe(200);
    expect(res.body.items.map((item) => item.kind)).toEqual(['LOST_FOUND', 'TEAM', 'POST']);
    expect(res.body.items.map((item) => item._id)).toEqual([String(lost._id), String(team._id), String(post._id)]);

    const raw = JSON.stringify(res.body);
    expect(raw).not.toContain('private@example.com');
    expect(raw).not.toContain('9876543210');
    expect(raw).not.toContain('removed@example.com');
    expect(raw).not.toContain('done@example.com');
    expect(raw).not.toContain('passwordHash');
    expect(res.body.items.every((item) => ['POST', 'LOST_FOUND', 'TEAM'].includes(item.kind))).toBe(true);
  });

  test('filters by type, category and team skill/mode while keeping q regex-safe', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();

    await Post.create({ type: 'SELL', title: 'React laptop', category: 'LAPTOP', description: 'A usable laptop.', price: 0, contact: { email: 'sell@example.com' }, owner: owner.user._id, status: 'ACTIVE', ageYears: 1, condition: 'GOOD' });
    await Post.create({ type: 'REQUEST', title: 'Need assignment drafter', category: 'DRAFTER', description: 'Need one for class.', price: 500, contact: { email: 'request@example.com' }, owner: owner.user._id, status: 'ACTIVE' });
    await Post.create({ type: 'SELL', title: 'Maths Books', category: 'BOOKS', description: 'Text books.', price: 300, contact: { phone: '9123456789' }, owner: owner.user._id, status: 'ACTIVE' });
    await LostFoundPost.create({ kind: 'LOST', category: 'BOOKS_NOTES', itemName: 'Dsa notes', place: 'Library', eventDate: dateOnly(), contact: 'lf@example.com', owner: owner.user._id, status: 'ACTIVE' });
    await LostFoundPost.create({ kind: 'FOUND', category: 'ELECTRONICS', itemName: 'Phone (found)', place: 'Canteen', eventDate: dateOnly(), contact: 'lf2@example.com', owner: owner.user._id, status: 'ACTIVE' });
    await TeamPost.create({ hackathonName: 'React Sprint', eventDate: dateOnly(), skillsNeeded: ['React', 'Node.js'], spotsNeeded: 2, genderPref: 'ANY', mode: 'ONLINE', owner: owner.user._id, status: 'ACTIVE' });

    const sell = await request(app).get(`${API}?type=SELL`).set(auth(viewer.token));
    expect(sell.status).toBe(200);
    expect(sell.body.items.every((item) => item.kind === 'POST' && item.type === 'SELL')).toBe(true);

    const laptop = await request(app).get(`${API}?type=SELL&category=LAPTOP`).set(auth(viewer.token));
    expect(laptop.body.items).toHaveLength(1);
    expect(laptop.body.items[0].category).toBe('LAPTOP');

    const books = await request(app).get(`${API}?type=REQUEST&category=DRAFTER`).set(auth(viewer.token));
    expect(books.body.items).toHaveLength(1);
    expect(books.body.items[0].category).toBe('DRAFTER');

    const free = await request(app).get(`${API}?type=FREE_ONLY`).set(auth(viewer.token));
    expect(free.body.items.every((item) => item.kind === 'POST' && item.price === 0)).toBe(true);

    const lost = await request(app).get(`${API}?type=LOST&category=BOOKS_NOTES`).set(auth(viewer.token));
    expect(lost.body.items).toHaveLength(1);
    expect(lost.body.items[0].lostKind).toBe('LOST');
    expect(lost.body.items[0].category).toBe('BOOKS_NOTES');

    const teams = await request(app).get(`${API}?type=TEAMS&skill=react&mode=ONLINE`).set(auth(viewer.token));
    expect(teams.body.items).toHaveLength(1);
    expect(teams.body.items[0].kind).toBe('TEAM');
    expect(teams.body.items[0].mode).toBe('ONLINE');

    for (const q of ['(', '.*', '[', '])']) {
      const res = await request(app).get(`${API}?q=${encodeURIComponent(q)}`).set(auth(viewer.token));
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.items)).toBe(true);
    }

    const search = await request(app).get(`${API}?q=${encodeURIComponent('notes')}`).set(auth(viewer.token));
    expect(search.body.items.map((item) => item.kind)).toEqual(['LOST_FOUND']);
  });

  test('cursor pagination is de-duplicated even at identical timestamps', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();
    const same = new Date(Date.now() - 10000);
    const ids = [];

    for (let i = 0; i < 3; i += 1) {
      const post = await Post.create({ type: 'SELL', title: `Post ${i}`, category: 'PHONE', description: 'A working phone.', price: i * 100, contact: { phone: '9876543210' }, owner: owner.user._id, status: 'ACTIVE', createdAt: same, ageYears: 1, condition: 'GOOD' });
      ids.push(String(post._id));
    }
    for (let i = 0; i < 2; i += 1) {
      const lost = await LostFoundPost.create({ kind: 'FOUND', category: 'OTHER', itemName: `Lost ${i}`, place: 'Gate', eventDate: dateOnly(), contact: 'secret@example.com', owner: owner.user._id, status: 'ACTIVE', createdAt: same });
      ids.push(String(lost._id));
    }

    const seen = [];
    let cursor = null;
    do {
      const query = new URLSearchParams({ limit: '2' });
      if (cursor) query.set('cursor', cursor);
      const res = await request(app).get(`${API}?${query}`).set(auth(viewer.token));
      expect(res.status).toBe(200);
      seen.push(...res.body.items.map((item) => String(item._id)));
      cursor = res.body.nextCursor;
      expect(seen.length).toBeLessThanOrEqual(ids.length);
    } while (cursor);

    expect(seen).toHaveLength(5);
    expect(new Set(seen).size).toBe(5);
  });

  test('L&F category is persisted with OTHER default for legacy-like posts', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();

    const explicit = await LostFoundPost.create({ kind: 'LOST', category: 'KEYS', itemName: 'Keychain', place: 'Gate', eventDate: dateOnly(), contact: 'key@example.com', owner: owner.user._id, status: 'ACTIVE' });
    const legacy = await LostFoundPost.create({ kind: 'FOUND', itemName: 'Unknown item', place: 'Gate', eventDate: dateOnly(), contact: 'legacy@example.com', owner: owner.user._id, status: 'ACTIVE' });

    expect(explicit.category).toBe('KEYS');
    expect(legacy.category).toBe('OTHER');

    const keys = await request(app).get(`${API}?type=LOST&category=KEYS`).set(auth(viewer.token));
    expect(keys.body.items).toHaveLength(1);
    expect(keys.body.items[0]._id).toBe(String(explicit._id));

    const other = await request(app).get(`${API}?type=FOUND&category=OTHER`).set(auth(viewer.token));
    expect(other.body.items).toHaveLength(1);
    expect(other.body.items[0]._id).toBe(String(legacy._id));
  });
});
