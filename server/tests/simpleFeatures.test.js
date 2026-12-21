const { describe, test, expect, beforeAll, afterAll, beforeEach } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const TeamPost = require('../src/models/TeamPost');
const TeamRequest = require('../src/models/TeamRequest');
const LostFoundPost = require('../src/models/LostFoundPost');
const env = require('../src/config/env');
const app = require('../src/app');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/testDb');

const API = '/api/v1';
let sequence = 0;

async function makeUser(overrides = {}) {
  sequence += 1;
  const user = await User.create({
    name: `Feature Student ${sequence}`,
    email: `feature.student.${sequence}@example.com`,
    passwordHash: 'not-a-real-hash',
    department: 'Computer Science & Engineering',
    year: 2,
    ...overrides,
  });
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
  return { user, token };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

async function seedTeam(owner, overrides = {}) {
  return TeamPost.create({
    hackathonName: 'Campus Sustainability Hack',
    eventDate: new Date().toISOString().slice(0, 10),
    skillsNeeded: ['React'],
    spotsNeeded: 3,
    genderPref: 'ANY',
    mode: 'ONLINE',
    description: 'Build a useful campus app.',
    owner: owner._id,
    status: 'ACTIVE',
    ...overrides,
  });
}

async function seedLostFound(owner, overrides = {}) {
  return LostFoundPost.create({
    kind: 'LOST',
    category: 'OTHER',
    itemName: 'Black umbrella',
    place: 'Library',
    eventDate: new Date().toISOString().slice(0, 10),
    contact: 'student@example.com',
    owner: owner._id,
    status: 'ACTIVE',
    ...overrides,
  });
}

function dateOffset(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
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

describe('deleted related users and teams', () => {
  test('team feed and detail return Former member when the owner was deleted', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();
    const team = await seedTeam(owner.user);
    await TeamRequest.create({
      team: team._id,
      applicant: viewer.user._id,
      contact: 'viewer@example.com',
      status: 'ACCEPTED',
    });
    await User.deleteOne({ _id: owner.user._id });

    const feed = await request(app).get(`${API}/teams`).set(auth(viewer.token));
    expect(feed.status).toBe(200);
    expect(feed.body.items[0].owner).toEqual({
      _id: null,
      name: 'Former member',
      department: '',
      year: null,
    });

    const detail = await request(app).get(`${API}/teams/${team._id}`).set(auth(viewer.token));
    expect(detail.status).toBe(200);
    expect(detail.body.team.owner).toEqual({
      _id: null,
      name: 'Former member',
      department: '',
      year: null,
    });
    expect(detail.body.team).not.toHaveProperty('ownerContact');
  });

  test('lost-and-found feed and detail return Former member when the owner was deleted', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();
    const post = await seedLostFound(owner.user);
    await User.deleteOne({ _id: owner.user._id });

    const feed = await request(app).get(`${API}/lost-found`).set(auth(viewer.token));
    expect(feed.status).toBe(200);
    expect(feed.body.items[0].owner).toEqual({
      _id: null,
      name: 'Former member',
      department: '',
      year: null,
    });

    const detail = await request(app).get(`${API}/lost-found/${post._id}`).set(auth(viewer.token));
    expect(detail.status).toBe(200);
    expect(detail.body.post.owner).toEqual({
      _id: null,
      name: 'Former member',
      department: '',
      year: null,
    });
    expect(detail.body.post).not.toHaveProperty('contact');
  });

  test('team requests tolerate deleted applicants and skip requests whose team was deleted', async () => {
    const owner = await makeUser();
    const applicant = await makeUser();
    const team = await seedTeam(owner.user);
    const requestDoc = await TeamRequest.create({
      team: team._id,
      applicant: applicant.user._id,
      contact: 'applicant@example.com',
      status: 'PENDING',
    });

    await User.deleteOne({ _id: applicant.user._id });
    const requests = await request(app)
      .get(`${API}/teams/${team._id}/requests`)
      .set(auth(owner.token));
    expect(requests.status).toBe(200);
    expect(requests.body.requests[0].applicant.name).toBe('Former member');
    expect(requests.body.requests[0]).not.toHaveProperty('contact');

    const decision = await request(app)
      .patch(`${API}/teams/${team._id}/requests/${requestDoc._id}`)
      .set(auth(owner.token))
      .send({ status: 'ACCEPTED' });
    expect(decision.status).toBe(200);
    expect(decision.body.request.applicant.name).toBe('Former member');

    const anotherApplicant = await makeUser();
    const anotherTeam = await seedTeam(owner.user, { hackathonName: 'Another Campus Hack' });
    await TeamRequest.create({
      team: anotherTeam._id,
      applicant: anotherApplicant.user._id,
      contact: 'another@example.com',
      status: 'PENDING',
    });
    await TeamPost.deleteOne({ _id: anotherTeam._id });

    const myRequests = await request(app)
      .get(`${API}/teams/requests/mine`)
      .set(auth(anotherApplicant.token));
    expect(myRequests.status).toBe(200);
    expect(myRequests.body.items).toEqual([]);
  });
});

describe('POST /teams', () => {
  test('creates a team with the exact CreateTeam client payload and allows today', async () => {
    const { token } = await makeUser();
    const payload = {
      hackathonName: 'Campus Sustainability Hack',
      eventDate: dateOffset(0),
      skillsNeeded: ['React', 'Node.js'],
      spotsNeeded: 3,
      genderPref: 'ANY',
      mode: 'ONLINE',
      description: 'Build a useful campus app.',
    };

    const response = await request(app).post(`${API}/teams`).set(auth(token)).send(payload);
    expect(response.status).toBe(201);
    expect(response.body.team).toMatchObject({
      hackathonName: payload.hackathonName,
      eventDate: payload.eventDate,
      skillsNeeded: payload.skillsNeeded,
      spotsNeeded: payload.spotsNeeded,
      genderPref: payload.genderPref,
      mode: payload.mode,
      description: payload.description,
    });
  });

  test('rejects a past event date with a clear field error', async () => {
    const { token } = await makeUser();
    const response = await request(app)
      .post(`${API}/teams`)
      .set(auth(token))
      .send({
        hackathonName: 'Campus Sustainability Hack',
        eventDate: dateOffset(-1),
        skillsNeeded: ['React'],
        spotsNeeded: 3,
        genderPref: 'ANY',
        mode: 'ONLINE',
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toContainEqual({
      field: 'eventDate',
      message: 'Event date cannot be in the past',
    });
  });
});

describe('PATCH /lost-found/:id', () => {
  test('owner can edit a post, clear its image and replace legacy contact with separate methods', async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const post = await seedLostFound(owner.user, { imageUrl: 'https://example.com/umbrella.jpg' });

    const response = await request(app)
      .patch(`${API}/lost-found/${post._id}`)
      .set(auth(owner.token))
      .send({
        kind: 'FOUND',
        category: 'OTHER',
        itemName: 'Blue umbrella',
        place: 'Library entrance',
        eventDate: dateOffset(0),
        contactEmail: 'finder@example.com',
        contactPhone: '9876543210',
        owner: String(other.user._id),
        status: 'DONE',
        doneAt: new Date().toISOString(),
      });

    expect(response.status).toBe(200);
    expect(response.body.post).toMatchObject({
      itemName: 'Blue umbrella',
      kind: 'FOUND',
      contactEmail: 'finder@example.com',
      contactPhone: '9876543210',
      status: 'ACTIVE',
      owner: { _id: String(owner.user._id) },
    });
    expect(response.body.post.contact).toBeUndefined();
    expect(response.body.post.imageUrl).toBeUndefined();

    const stored = await LostFoundPost.findById(post._id).lean();
    expect(stored.contact).toBeUndefined();
    expect(stored.imageUrl).toBeUndefined();
    expect(stored.status).toBe('ACTIVE');

    const list = await request(app).get(`${API}/lost-found/mine`).set(auth(owner.token));
    expect(list.status).toBe(200);
    expect(list.body.items[0]).not.toHaveProperty('contactEmail');
    expect(list.body.items[0]).not.toHaveProperty('contactPhone');

    const forbidden = await request(app)
      .patch(`${API}/lost-found/${post._id}`)
      .set(auth(other.token))
      .send({ kind: 'FOUND', itemName: 'Other item', place: 'Hall', eventDate: dateOffset(0), contactEmail: 'other@example.com' });
    expect(forbidden.status).toBe(403);
  });
});

describe('PATCH /teams/:id', () => {
  test('owner may retain an unchanged past date and clear optional description', async () => {
    const owner = await makeUser();
    const other = await makeUser();
    const oldDate = dateOffset(-2);
    const team = await seedTeam(owner.user, { eventDate: oldDate, description: 'Old description.' });

    const response = await request(app)
      .patch(`${API}/teams/${team._id}`)
      .set(auth(owner.token))
      .send({
        hackathonName: 'Updated Campus Hack',
        eventDate: oldDate,
        skillsNeeded: ['React', 'Design'],
        spotsNeeded: 4,
        genderPref: 'ANY',
        mode: 'HYBRID',
        owner: String(other.user._id),
        status: 'DONE',
        doneAt: new Date().toISOString(),
      });

    expect(response.status).toBe(200);
    expect(response.body.team).toMatchObject({
      hackathonName: 'Updated Campus Hack',
      eventDate: oldDate,
      mode: 'HYBRID',
      status: 'ACTIVE',
      owner: { _id: String(owner.user._id) },
    });
    expect(response.body.team.description).toBeUndefined();

    const stored = await TeamPost.findById(team._id).lean();
    expect(stored.description).toBeUndefined();
    expect(stored.status).toBe('ACTIVE');

    const newlyPast = await request(app)
      .patch(`${API}/teams/${team._id}`)
      .set(auth(owner.token))
      .send({
        hackathonName: 'Updated Campus Hack',
        eventDate: dateOffset(-3),
        skillsNeeded: [],
        spotsNeeded: 4,
        genderPref: 'ANY',
        mode: 'HYBRID',
      });
    expect(newlyPast.status).toBe(400);
    expect(newlyPast.body.errors).toContainEqual({
      field: 'eventDate',
      message: 'Event date cannot be in the past',
    });

    const forbidden = await request(app)
      .patch(`${API}/teams/${team._id}`)
      .set(auth(other.token))
      .send({
        hackathonName: 'Updated Campus Hack',
        eventDate: oldDate,
        skillsNeeded: [],
        spotsNeeded: 4,
        genderPref: 'ANY',
        mode: 'HYBRID',
      });
    expect(forbidden.status).toBe(403);
  });
});

describe('contact privacy on list responses', () => {
  test('Lost & Found search and cursor conditions are combined', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();
    const anchor = await seedLostFound(owner.user, {
      itemName: 'Umbrella red',
      createdAt: new Date(Date.now() - 1000),
    });
    await seedLostFound(owner.user, {
      itemName: 'Umbrella black',
      createdAt: new Date(Date.now() - 3000),
    });
    await seedLostFound(owner.user, {
      itemName: 'Black wallet',
      createdAt: new Date(Date.now() - 2000),
    });
    const cursor = Buffer.from(`${anchor.createdAt.toISOString()}_${anchor._id}`, 'utf8').toString('base64');

    const response = await request(app)
      .get(`${API}/lost-found`)
      .query({ q: 'Umbrella', cursor })
      .set(auth(viewer.token));

    expect(response.status).toBe(200);
    expect(response.body.items.map((item) => item.itemName)).toEqual(['Umbrella black']);
  });

  test('Lost & Found feed omits all contact fields', async () => {
    const owner = await makeUser();
    const viewer = await makeUser();
    await seedLostFound(owner.user, {
      contactEmail: 'private@example.com',
      contactInstagram: 'private_handle',
      contactPhone: '9876543210',
    });

    const response = await request(app).get(`${API}/lost-found`).set(auth(viewer.token));
    expect(response.status).toBe(200);
    const serialized = JSON.stringify(response.body);
    expect(serialized).not.toContain('private@example.com');
    expect(serialized).not.toContain('private_handle');
    expect(serialized).not.toContain('9876543210');
  });

  test('my team request lists omit applicant contact values', async () => {
    const owner = await makeUser();
    const applicant = await makeUser();
    const team = await seedTeam(owner.user);
    await TeamRequest.create({
      team: team._id,
      applicant: applicant.user._id,
      contact: 'private-applicant@example.com',
      status: 'PENDING',
    });

    const response = await request(app)
      .get(`${API}/teams/requests/mine`)
      .set(auth(applicant.token));
    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0]).not.toHaveProperty('contact');
    expect(JSON.stringify(response.body)).not.toContain('private-applicant@example.com');
  });

  test('only accepted team applicants receive owner email on detail', async () => {
    const owner = await makeUser();
    const accepted = await makeUser();
    const pending = await makeUser();
    const team = await seedTeam(owner.user);
    await TeamRequest.create({ team: team._id, applicant: accepted.user._id, contact: 'accepted@example.com', status: 'ACCEPTED' });
    await TeamRequest.create({ team: team._id, applicant: pending.user._id, contact: 'pending@example.com', status: 'PENDING' });

    const acceptedDetail = await request(app).get(`${API}/teams/${team._id}`).set(auth(accepted.token));
    expect(acceptedDetail.status).toBe(200);
    expect(acceptedDetail.body.team.ownerContact).toBe(owner.user.email);

    const pendingDetail = await request(app).get(`${API}/teams/${team._id}`).set(auth(pending.token));
    expect(pendingDetail.status).toBe(200);
    expect(pendingDetail.body.team).not.toHaveProperty('ownerContact');

    const ownerRequests = await request(app).get(`${API}/teams/${team._id}/requests`).set(auth(owner.token));
    expect(ownerRequests.status).toBe(200);
    expect(ownerRequests.body.requests[0]).not.toHaveProperty('contact');
  });
});
