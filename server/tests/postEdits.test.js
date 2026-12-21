const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const Post = require('../src/models/Post');
const env = require('../src/config/env');
const app = require('../src/app');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

const API = '/api/v1';
let sequence = 0;

async function makeUser() {
  sequence += 1;
  const user = await User.create({
    name: `Edit Student ${sequence}`,
    email: `edit.student.${sequence}@example.com`,
    passwordHash: 'not-a-real-hash',
    department: 'Computer Science & Engineering',
    year: 2,
  });
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
  return { user, token };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

async function seedPost(owner, overrides = {}) {
  return Post.create({
    type: 'SELL',
    title: 'Used laptop',
    category: 'LAPTOP',
    brand: 'Lenovo',
    model: 'ThinkPad',
    ageYears: 2,
    condition: 'GOOD',
    description: 'Works well and includes its charger.',
    imageUrl: 'https://example.com/laptop.jpg',
    pickupPlace: 'Library',
    price: 25000,
    contact: { email: 'owner@example.com', phone: '9876543210' },
    owner: owner._id,
    status: 'ACTIVE',
    ...overrides,
  });
}

const validReplacement = (overrides = {}) => ({
  type: 'SELL',
  title: 'Updated laptop',
  category: 'LAPTOP',
  ageYears: 2,
  condition: 'GOOD',
  description: 'Still works well and includes accessories.',
  price: 22000,
  contact: { phone: '9876543210' },
  section: 'ELECTRONICS',
  ...overrides,
});

beforeAll(async () => {
  await connectTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

beforeEach(async () => {
  await clearTestDb();
});

describe('PATCH /posts/:id', () => {
  test('allows the owner to edit an ACTIVE post and unsets cleared optional fields', async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const post = await seedPost(owner.user);

    const response = await request(app)
      .patch(`${API}/posts/${post._id}`)
      .set(auth(owner.token))
      .send({
        ...validReplacement(),
        owner: String(other.user._id),
        status: 'DONE',
        doneAt: new Date().toISOString(),
        finalPrice: 1,
        counterparty: String(other.user._id),
      });

    expect(response.status).toBe(200);
    expect(response.body.post).toMatchObject({
      title: 'Updated laptop',
      status: 'ACTIVE',
      owner: { _id: String(owner.user._id) },
      contact: { phone: '9876543210' },
    });
    expect(response.body.post.imageUrl).toBeUndefined();
    expect(response.body.post.brand).toBeUndefined();
    expect(response.body.post).not.toHaveProperty('doneAt');
    expect(response.body.post).not.toHaveProperty('finalPrice');
    expect(response.body.post).not.toHaveProperty('counterparty');

    const stored = await Post.findById(post._id).lean();
    expect(stored.imageUrl).toBeUndefined();
    expect(stored.brand).toBeUndefined();
    expect(stored.model).toBeUndefined();
    expect(stored.pickupPlace).toBeUndefined();
    expect(stored.status).toBe('ACTIVE');
    expect(String(stored.owner)).toBe(String(owner.user._id));
  });

  test('rejects non-owners and non-ACTIVE posts', async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const active = await seedPost(owner.user);
    const forbidden = await request(app)
      .patch(`${API}/posts/${active._id}`)
      .set(auth(other.token))
      .send(validReplacement());
    expect(forbidden.status).toBe(403);
    expect(forbidden.body.code).toBe('NOT_POST_OWNER');

    const done = await seedPost(owner.user, { status: 'DONE', doneAt: new Date(), finalPrice: 100 });
    const conflict = await request(app)
      .patch(`${API}/posts/${done._id}`)
      .set(auth(owner.token))
      .send(validReplacement());
    expect(conflict.status).toBe(409);
    expect(conflict.body.code).toBe('POST_NOT_ACTIVE');
  });

  test('does not allow changing a post between E-waste and Study', async () => {
    const owner = await makeUser();
    const post = await seedPost(owner.user);
    const response = await request(app)
      .patch(`${API}/posts/${post._id}`)
      .set(auth(owner.token))
      .send(validReplacement({ category: 'BOOKS', section: undefined }));

    expect(response.status).toBe(400);
    expect(response.body.errors).toContainEqual({
      field: 'section',
      message: 'A post cannot move between E-waste and Study',
    });
  });
});
