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
