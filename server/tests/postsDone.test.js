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
const doneUrl = (id) => `${API}/posts/${id}/done`;

async function seedPost(owner, spec = {}) {
  return Post.create({
    type: spec.type || 'SELL',
    title: spec.title || `Post ${seq}`,
    category: spec.category || 'PHONE',
    ageYears: 1,
    condition: 'GOOD',
    description: 'Seeded post for done tests.',
    price: spec.price ?? 1200,
    contact: spec.contact || { phone: '9876543210', email: 'owner-contact@example.com' },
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

describe('POST /posts/:id/done', () => {
  test('requires authentication', async () => {
    const owner = await makeUser();
    const post = await seedPost(owner.user);
    const res = await request(app).post(doneUrl(post._id)).send({});
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_REQUIRED');
  });

  test('rejects malformed ids with 400 and missing or removed posts with 404', async () => {
    const { user, token } = await makeUser();

    const malformed = await request(app).post(doneUrl('not-an-id')).set(auth(token)).send({});
    expect(malformed.status).toBe(400);
    expect(malformed.body.code).toBe('VALIDATION_ERROR');
    expect(fieldsOf(malformed)).toContain('id');

    const missing = await request(app)
      .post(doneUrl(new mongoose.Types.ObjectId()))
      .set(auth(token))
      .send({});
    expect(missing.status).toBe(404);
    expect(missing.body.code).toBe('POST_NOT_FOUND');

    const removed = await seedPost(user, { status: 'REMOVED' });
    const removedAsOwner = await request(app).post(doneUrl(removed._id)).set(auth(token)).send({});
    expect(removedAsOwner.status).toBe(404);
    expect(removedAsOwner.body.code).toBe('POST_NOT_FOUND');

    const other = await makeUser();
    const removedAsOther = await request(app).post(doneUrl(removed._id)).set(auth(other.token)).send({});
    expect(removedAsOther.status).toBe(404);
    expect(removedAsOther.body.code).toBe('POST_NOT_FOUND');
  });

  test('only the owner can mark a post done', async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const post = await seedPost(owner.user, { price: 1200 });

    const res = await request(app).post(doneUrl(post._id)).set(auth(other.token)).send({ finalPrice: 1 });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('NOT_POST_OWNER');

    const stored = await Post.findById(post._id).lean();
    expect(stored.status).toBe('ACTIVE');
    expect(stored.finalPrice).toBeUndefined();
    expect(stored.doneAt).toBeUndefined();
  });

  test('owner marks done with finalPrice defaulting to the listed price and no counterparty', async () => {
    const owner = await makeUser();
    const post = await seedPost(owner.user, { price: 1200 });

    const res = await request(app).post(doneUrl(post._id)).set(auth(owner.token)).send({});
    expect(res.status).toBe(200);
    expect(res.body.post).toMatchObject({
      _id: String(post._id),
      status: 'DONE',
      finalPrice: 1200,
    });
    expect(typeof res.body.post.doneAt).toBe('string');
    expect(res.body.post.counterparty).toBeUndefined();
    expect(JSON.stringify(res.body.post)).not.toContain('passwordHash');

    const stored = await Post.findById(post._id).lean();
    expect(stored.status).toBe('DONE');
    expect(stored.finalPrice).toBe(1200);
    expect(stored.doneAt).toBeInstanceOf(Date);
    expect(stored.counterparty).toBeUndefined();

    const feed = await request(app).get(`${API}/posts`).set(auth(owner.token));
    expect(feed.status).toBe(200);
    expect(feed.body.items).toHaveLength(0);
  });

  test('accepts an explicit finalPrice including 0 and rejects invalid amounts', async () => {
    const owner = await makeUser();

    const discounted = await seedPost(owner.user, { price: 1200 });
    const override = await request(app)
      .post(doneUrl(discounted._id))
      .set(auth(owner.token))
      .send({ finalPrice: 450 });
    expect(override.status).toBe(200);
    expect(override.body.post.finalPrice).toBe(450);

    const free = await seedPost(owner.user, { price: 1200 });
    const zero = await request(app)
      .post(doneUrl(free._id))
      .set(auth(owner.token))
      .send({ finalPrice: 0 });
    expect(zero.status).toBe(200);
    expect(zero.body.post.finalPrice).toBe(0);

    const bad = await seedPost(owner.user, { price: 1200 });
    for (const finalPrice of [-1, -0.5, 200001, '500', null]) {
      const res = await request(app)
        .post(doneUrl(bad._id))
        .set(auth(owner.token))
        .send({ finalPrice });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(fieldsOf(res)).toContain('finalPrice');
    }
    const stored = await Post.findById(bad._id).lean();
    expect(stored.status).toBe('ACTIVE');
  });

  test('tags a counterparty by email (case-insensitive) and returns only their name', async () => {
    const owner = await makeUser();
    const tagged = await makeUser({ name: 'Asha Verma', email: 'asha.verma@example.com' });
    const post = await seedPost(owner.user, { price: 1200 });

    const res = await request(app)
      .post(doneUrl(post._id))
      .set(auth(owner.token))
      .send({ counterpartyEmail: `  ${tagged.user.email.toUpperCase()}  ` });
    expect(res.status).toBe(200);
    expect(res.body.post.counterparty).toEqual({
      _id: String(tagged.user._id),
      name: 'Asha Verma',
    });
    const raw = JSON.stringify(res.body);
    expect(raw).not.toContain('asha.verma@example.com');
    expect(raw).not.toContain(tagged.user.email);
    expect(raw).not.toContain('passwordHash');

    const stored = await Post.findById(post._id).lean();
    expect(String(stored.counterparty)).toBe(String(tagged.user._id));

    // DONE detail: visible to the counterparty, hidden from others.
    const other = await makeUser();
    const cpDetail = await request(app).get(`${API}/posts/${post._id}`).set(auth(tagged.token));
    expect(cpDetail.status).toBe(200);
    expect(cpDetail.body.post.counterparty).toEqual({
      _id: String(tagged.user._id),
      name: 'Asha Verma',
    });
    expect(JSON.stringify(cpDetail.body)).not.toContain(tagged.user.email);

    const otherDetail = await request(app).get(`${API}/posts/${post._id}`).set(auth(other.token));
    expect(otherDetail.status).toBe(404);
  });

  test('rejects self-tagging, unknown emails, banned users and invalid emails', async () => {
    const owner = await makeUser({ email: 'owner.one@example.com' });
    const banned = await makeUser({ email: 'banned.one@example.com', isBanned: true });
    const post = await seedPost(owner.user, { price: 1200 });

    const self = await request(app)
      .post(doneUrl(post._id))
      .set(auth(owner.token))
      .send({ counterpartyEmail: 'Owner.One@Example.com' });
    expect(self.status).toBe(400);
    expect(self.body.code).toBe('INVALID_COUNTERPARTY');
    expect(fieldsOf(self)).toContain('counterpartyEmail');

    const unknown = await request(app)
      .post(doneUrl(post._id))
      .set(auth(owner.token))
      .send({ counterpartyEmail: 'nobody@example.com' });
    expect(unknown.status).toBe(400);
    expect(unknown.body.code).toBe('INVALID_COUNTERPARTY');
    expect(fieldsOf(unknown)).toContain('counterpartyEmail');

    const bannedRes = await request(app)
      .post(doneUrl(post._id))
      .set(auth(owner.token))
      .send({ counterpartyEmail: banned.user.email });
    expect(bannedRes.status).toBe(400);
    expect(bannedRes.body.code).toBe('INVALID_COUNTERPARTY');
    expect(fieldsOf(bannedRes)).toContain('counterpartyEmail');

    const invalid = await request(app)
      .post(doneUrl(post._id))
      .set(auth(owner.token))
      .send({ counterpartyEmail: 'not-an-email' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.code).toBe('VALIDATION_ERROR');
    expect(fieldsOf(invalid)).toContain('counterpartyEmail');

    const stored = await Post.findById(post._id).lean();
    expect(stored.status).toBe('ACTIVE');
    expect(stored.counterparty).toBeUndefined();
  });

  test('blank optional fields are treated as omitted', async () => {
    const owner = await makeUser();
    const post = await seedPost(owner.user, { price: 500 });
    const res = await request(app)
      .post(doneUrl(post._id))
      .set(auth(owner.token))
      .send({ counterpartyEmail: '   ' });
    expect(res.status).toBe(200);
    expect(res.body.post.status).toBe('DONE');
    expect(res.body.post.finalPrice).toBe(500);
    expect(res.body.post.counterparty).toBeUndefined();
  });

  test('a second request returns 409 and does not change the completed post', async () => {
    const owner = await makeUser();
    const firstTag = await makeUser({ name: 'First Tag' });
    const secondTag = await makeUser({ name: 'Second Tag' });
    const post = await seedPost(owner.user, { price: 1200 });

    const first = await request(app)
      .post(doneUrl(post._id))
      .set(auth(owner.token))
      .send({ finalPrice: 900, counterpartyEmail: firstTag.user.email });
    expect(first.status).toBe(200);

    const second = await request(app)
      .post(doneUrl(post._id))
      .set(auth(owner.token))
      .send({ finalPrice: 100, counterpartyEmail: secondTag.user.email });
    expect(second.status).toBe(409);
    expect(second.body.code).toBe('POST_ALREADY_DONE');

    const stored = await Post.findById(post._id).lean();
    expect(stored.status).toBe('DONE');
    expect(stored.finalPrice).toBe(900);
    expect(String(stored.counterparty)).toBe(String(firstTag.user._id));

    const asOther = await request(app).post(doneUrl(post._id)).set(auth(secondTag.token)).send({});
    expect(asOther.status).toBe(403);
    expect(asOther.body.code).toBe('NOT_POST_OWNER');
  });

  test('concurrent Done requests: exactly one 200, one 409, one stored update', async () => {
    const owner = await makeUser();
    const post = await seedPost(owner.user, { price: 1200 });

    const [a, b] = await Promise.all([
      request(app).post(doneUrl(post._id)).set(auth(owner.token)).send({ finalPrice: 100 }),
      request(app).post(doneUrl(post._id)).set(auth(owner.token)).send({ finalPrice: 200 }),
    ]);
    const sorted = [a, b].sort((x, y) => x.status - y.status);
    expect(sorted.map((r) => r.status)).toEqual([200, 409]);
    expect(sorted[1].body.code).toBe('POST_ALREADY_DONE');

    const winner = a.status === 200 ? a : b;
    const stored = await Post.findById(post._id).lean();
    expect(stored.status).toBe('DONE');
    expect(stored.finalPrice).toBe(winner.body.post.finalPrice);
    expect(stored.doneAt).toBeInstanceOf(Date);
    expect(await Post.countDocuments({ status: 'DONE' })).toBe(1);
  });
});
