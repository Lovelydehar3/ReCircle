const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const User = require('../src/models/User');
const { POST_CATEGORIES, STUDY_CATEGORIES, getPostSection } = require('../src/utils/postConstants');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

const PASSWORD = 'Password123!';

async function createUserAndLogin(email) {
  const passwordHash = await bcrypt.hash(PASSWORD, 4);
  const user = await User.create({
    name: 'Test Student',
    email,
    passwordHash,
    department: 'Computer Science & Engineering',
    year: 3,
    role: 'STUDENT',
    isVerified: true,
    isBanned: false,
  });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: PASSWORD });
  return { user, token: res.body.token };
}

function basePayload(overrides = {}) {
  return {
    type: 'SELL',
    title: 'Sample item title',
    category: 'PHONE',
    section: 'ELECTRONICS',
    ageYears: 1,
    condition: 'NEW',
    description: 'Working properly with all accessories included.',
    price: 500,
    contact: { email: 'seller@campus.edu' },
    ...overrides,
  };
}

describe('Publish bug fixes (STUDY_OTHER, condition, all categories)', () => {
  let token;

  beforeAll(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
    const auth = await createUserAndLogin('publish@campus.edu');
    token = auth.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  test('Bug 1: SELL rejects missing condition and accepts valid conditions; REQUEST allows empty', async () => {
    const missingCondition = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send(basePayload({ type: 'SELL', condition: undefined }));

    expect(missingCondition.status).toBe(400);
    expect(missingCondition.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'condition' })]),
    );

    const requestWithoutCondition = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send(basePayload({ type: 'REQUEST', ageYears: undefined, condition: undefined }));

    expect(requestWithoutCondition.status).toBe(201);
  });

  test('Bug 2: STUDY + STUDY_OTHER publishes and appears only in STUDY feed', async () => {
    const studyOtherRes = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send(
        basePayload({
          title: 'Lab manual bundle',
          category: 'STUDY_OTHER',
          section: 'STUDY',
        }),
      );
    expect(studyOtherRes.status).toBe(201);
    expect(studyOtherRes.body.post.category).toBe('STUDY_OTHER');

    const electronicsOtherRes = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send(
        basePayload({
          title: 'Miscellaneous cable',
          category: 'OTHER',
          section: 'ELECTRONICS',
        }),
      );
    expect(electronicsOtherRes.status).toBe(201);
    expect(electronicsOtherRes.body.post.category).toBe('OTHER');

    const studyFeed = await request(app)
      .get('/api/v1/posts?section=STUDY')
      .set('Authorization', `Bearer ${token}`);
    expect(studyFeed.status).toBe(200);
    const studyIds = studyFeed.body.items.map((item) => item.category);
    expect(studyIds).toContain('STUDY_OTHER');
    expect(studyIds).not.toContain('OTHER');

    const electronicsFeed = await request(app)
      .get('/api/v1/posts?section=ELECTRONICS')
      .set('Authorization', `Bearer ${token}`);
    expect(electronicsFeed.status).toBe(200);
    const elecIds = electronicsFeed.body.items.map((item) => item.category);
    expect(elecIds).toContain('OTHER');
    expect(elecIds).not.toContain('STUDY_OTHER');
  });

  test('Bug 2: rejects mismatched section/category combinations with section field error', async () => {
    const studyWithOther = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send(basePayload({ category: 'OTHER', section: 'STUDY' }));

    expect(studyWithOther.status).toBe(400);
    expect(studyWithOther.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'section' })]),
    );

    const electronicsWithStudyOther = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send(basePayload({ category: 'STUDY_OTHER', section: 'ELECTRONICS' }));

    expect(electronicsWithStudyOther.status).toBe(400);
    expect(electronicsWithStudyOther.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'section' })]),
    );
  });

  test('Bug 2: editing STUDY_OTHER keeps it in STUDY and rejects moving to ELECTRONICS', async () => {
    const created = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send(basePayload({ category: 'STUDY_OTHER', section: 'STUDY', title: 'Old study item' }));
    expect(created.status).toBe(201);
    const postId = created.body.post._id;

    const validEdit = await request(app)
      .patch(`/api/v1/posts/${postId}`)
      .set('Authorization', `Bearer ${token}`)
      .send(basePayload({ category: 'STUDY_OTHER', section: 'STUDY', title: 'Updated study item' }));
    expect(validEdit.status).toBe(200);
    expect(validEdit.body.post.title).toBe('Updated study item');

    const badMove = await request(app)
      .patch(`/api/v1/posts/${postId}`)
      .set('Authorization', `Bearer ${token}`)
      .send(basePayload({ category: 'OTHER', section: 'ELECTRONICS', title: 'Moved item' }));
    expect(badMove.status).toBe(400);
    expect(badMove.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'section' })]),
    );
  });

  test('Every category in POST_CATEGORIES publishes for both SELL and REQUEST', async () => {
    for (const category of POST_CATEGORIES) {
      const section = getPostSection(category);
      const auth = await createUserAndLogin(`${category.toLowerCase()}@campus.edu`);

      const sellRes = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${auth.token}`)
        .send(
          basePayload({
            type: 'SELL',
            category,
            section,
            title: `Sell ${category}`,
            condition: 'GOOD',
            ageYears: 1,
          }),
        );
      expect(sellRes.status).toBe(201);
      expect(sellRes.body.post.category).toBe(category);

      const reqRes = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${auth.token}`)
        .send(
          basePayload({
            type: 'REQUEST',
            category,
            section,
            title: `Request ${category}`,
            condition: undefined,
            ageYears: undefined,
          }),
        );
      expect(reqRes.status).toBe(201);
      expect(reqRes.body.post.category).toBe(category);
    }
    expect(STUDY_CATEGORIES).toContain('STUDY_OTHER');
    expect(STUDY_CATEGORIES).not.toContain('OTHER');
  });
});
