const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_jwt_secret_key';
process.env.JWT_EXPIRES_IN = '1d';

const app = require('../src/app');
const User = require('../src/models/User');
const Event = require('../src/models/Event');
const Registration = require('../src/models/Registration');

let mongod;

function futureDateISO(days = 10) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().split('T')[0];
}

function pastDateISO(days = 10) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().split('T')[0];
}

describe('EventSphere Backend API', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
  });

  after(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Event.deleteMany({}),
      Registration.deleteMany({}),
    ]);
  });

  async function createUserAndLogin({ name = 'Test User', email = 'user@test.com', password = 'Password123!', role = 'user' } = {}) {
    const user = await User.create({ name, email, password, role });
    const res = await request(app).post('/api/auth/login').send({ email, password });
    return { user, token: res.body.token };
  }

  describe('Auth & Role Security', () => {
    it('registers a user and ignores any role in signup payload', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Sneaky User',
          email: 'sneaky@test.com',
          password: 'Password123!',
          role: 'admin',
        });

      assert.equal(res.status, 201);
      assert.ok(res.body.token);
      assert.equal(res.body.user.role, 'user');

      const dbUser = await User.findOne({ email: 'sneaky@test.com' });
      assert.equal(dbUser.role, 'user');
    });

    it('rejects duplicate email registration and invalid login', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@test.com',
        password: 'Password123!',
      });

      const dupRes = await request(app).post('/api/auth/register').send({
        name: 'Alice 2',
        email: 'alice@test.com',
        password: 'Password123!',
      });
      assert.equal(dupRes.status, 409);

      const badLogin = await request(app).post('/api/auth/login').send({
        email: 'alice@test.com',
        password: 'WrongPassword',
      });
      assert.equal(badLogin.status, 401);
    });

    it('returns current user on /api/auth/me and rejects expired tokens', async () => {
      const { user, token } = await createUserAndLogin();

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.user.email, user.email);

      const expiredToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '-1s' });
      const expRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);
      assert.equal(expRes.status, 401);
    });
  });

  describe('Events, Visibility & Permissions', () => {
    it('creates events as pending, hides unapproved from guests/others, and allows owner/admin', async () => {
      const { token: ownerToken } = await createUserAndLogin({ email: 'owner@test.com' });
      const { token: otherToken } = await createUserAndLogin({ email: 'other@test.com' });
      const { token: adminToken } = await createUserAndLogin({ email: 'admin@test.com', role: 'admin' });

      const createRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Future AI Conference',
          description: 'A deep dive into modern AI systems and engineering.',
          date: futureDateISO(15),
          time: '10:00',
          location: 'San Francisco, CA',
          capacity: 50,
        });

      assert.equal(createRes.status, 201);
      assert.equal(createRes.body.event.status, 'pending');
      const eventId = createRes.body.event._id;

      // Public list should not include pending event
      const listRes = await request(app).get('/api/events');
      assert.equal(listRes.status, 200);
      assert.equal(listRes.body.events.length, 0);

      // Guest & other user cannot view unapproved event details
      assert.equal((await request(app).get(`/api/events/${eventId}`)).status, 403);
      assert.equal(
        (await request(app).get(`/api/events/${eventId}`).set('Authorization', `Bearer ${otherToken}`)).status,
        403
      );

      // Owner and admin CAN view unapproved event details
      assert.equal(
        (await request(app).get(`/api/events/${eventId}`).set('Authorization', `Bearer ${ownerToken}`)).status,
        200
      );
      assert.equal(
        (await request(app).get(`/api/events/${eventId}`).set('Authorization', `Bearer ${adminToken}`)).status,
        200
      );
    });

    it('enforces edit/delete ownership, resets status on non-admin edit, and blocks capacity below registeredCount', async () => {
      const { user: owner, token: ownerToken } = await createUserAndLogin({ email: 'owner@test.com' });
      const { token: otherToken } = await createUserAndLogin({ email: 'other@test.com' });
      const { token: adminToken } = await createUserAndLogin({ email: 'admin@test.com', role: 'admin' });

      const event = await Event.create({
        title: 'Design Workshop',
        description: 'Hands-on UI systems workshop for product designers.',
        date: futureDateISO(20),
        time: '14:00',
        location: 'New York, NY',
        capacity: 10,
        registeredCount: 4,
        organizer: owner._id,
        status: 'approved',
      });

      // Other user cannot edit or delete
      const forbiddenEdit = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({
          title: 'Hacked Title',
          description: 'Hacked description text.',
          date: futureDateISO(20),
          time: '14:00',
          location: 'New York, NY',
          capacity: 10,
        });
      assert.equal(forbiddenEdit.status, 403);

      const forbiddenDel = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${otherToken}`);
      assert.equal(forbiddenDel.status, 403);

      // Cannot set capacity below registeredCount (4)
      const badCap = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Design Workshop Updated',
          description: 'Hands-on UI systems workshop for product designers.',
          date: futureDateISO(20),
          time: '14:00',
          location: 'New York, NY',
          capacity: 3,
        });
      assert.equal(badCap.status, 400);

      // Non-admin owner edit resets approved -> pending
      const ownerEdit = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Design Workshop v2',
          description: 'Hands-on UI systems workshop for product designers.',
          date: futureDateISO(20),
          time: '14:00',
          location: 'New York, NY',
          capacity: 12,
        });
      assert.equal(ownerEdit.status, 200);
      assert.equal(ownerEdit.body.event.status, 'pending');

      // Admin approves, then admin edits -> remains approved
      await request(app)
        .patch(`/api/admin/events/${event._id}/approve`)
        .set('Authorization', `Bearer ${adminToken}`);

      const adminEdit = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Design Workshop Admin Verified',
          description: 'Hands-on UI systems workshop for product designers.',
          date: futureDateISO(20),
          time: '14:00',
          location: 'New York, NY',
          capacity: 15,
        });
      assert.equal(adminEdit.status, 200);
      assert.equal(adminEdit.body.event.status, 'approved');

      // Owner can delete
      const delRes = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${ownerToken}`);
      assert.equal(delRes.status, 200);
    });

    it('filters approved events by search, location, and date range', async () => {
      const { user: organizer } = await createUserAndLogin({ email: 'org@test.com' });
      await Event.insertMany([
        {
          title: 'Alpha Summit',
          description: 'Alpha event description here.',
          date: futureDateISO(5),
          time: '10:00',
          location: 'San Francisco, CA',
          capacity: 100,
          organizer: organizer._id,
          status: 'approved',
        },
        {
          title: 'Beta Expo',
          description: 'Beta event description here.',
          date: futureDateISO(25),
          time: '10:00',
          location: 'London, UK',
          capacity: 100,
          organizer: organizer._id,
          status: 'approved',
        },
      ]);

      const searchRes = await request(app).get('/api/events?search=Alpha');
      assert.equal(searchRes.body.events.length, 1);
      assert.equal(searchRes.body.events[0].title, 'Alpha Summit');

      const locRes = await request(app).get('/api/events?location=London');
      assert.equal(locRes.body.events.length, 1);
      assert.equal(locRes.body.events[0].title, 'Beta Expo');

      const dateRes = await request(app).get(
        `/api/events?startDate=${futureDateISO(1)}&endDate=${futureDateISO(10)}`
      );
      assert.equal(dateRes.body.events.length, 1);
      assert.equal(dateRes.body.events[0].title, 'Alpha Summit');
    });
  });

  describe('Registrations & Atomic Overbooking Protection', () => {
    it('blocks registration for unapproved or past events and prevents duplicates', async () => {
      const { user: org } = await createUserAndLogin({ email: 'org@test.com' });
      const { token: userToken } = await createUserAndLogin({ email: 'att@test.com' });

      const pendingEvent = await Event.create({
        title: 'Pending Event',
        description: 'Pending event description.',
        date: futureDateISO(10),
        time: '10:00',
        location: 'Austin, TX',
        capacity: 10,
        organizer: org._id,
        status: 'pending',
      });

      const pastEvent = await Event.create({
        title: 'Past Event',
        description: 'Past event description.',
        date: pastDateISO(5),
        time: '10:00',
        location: 'Austin, TX',
        capacity: 10,
        organizer: org._id,
        status: 'approved',
      });

      const upcomingEvent = await Event.create({
        title: 'Upcoming Approved',
        description: 'Upcoming approved event description.',
        date: futureDateISO(10),
        time: '10:00',
        location: 'Austin, TX',
        capacity: 10,
        organizer: org._id,
        status: 'approved',
      });

      assert.equal(
        (await request(app).post(`/api/registrations/${pendingEvent._id}`).set('Authorization', `Bearer ${userToken}`)).status,
        400
      );
      assert.equal(
        (await request(app).post(`/api/registrations/${pastEvent._id}`).set('Authorization', `Bearer ${userToken}`)).status,
        400
      );

      const firstReg = await request(app)
        .post(`/api/registrations/${upcomingEvent._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(firstReg.status, 201);

      const dupReg = await request(app)
        .post(`/api/registrations/${upcomingEvent._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(dupReg.status, 409);
    });

    it('prevents overbooking under concurrent registrations and frees a seat on cancel', async () => {
      const { user: org } = await createUserAndLogin({ email: 'org@test.com' });
      const limitedEvent = await Event.create({
        title: 'Limited Capacity Event',
        description: 'Only 2 seats available for this exclusive session.',
        date: futureDateISO(12),
        time: '15:00',
        location: 'Tokyo, Japan',
        capacity: 2,
        organizer: org._id,
        status: 'approved',
      });

      // Create 8 concurrent users
      const users = await Promise.all(
        Array.from({ length: 8 }, (_, i) =>
          createUserAndLogin({ email: `concurrent${i}@test.com`, name: `User ${i}` })
        )
      );

      const responses = await Promise.all(
        users.map((u) =>
          request(app)
            .post(`/api/registrations/${limitedEvent._id}`)
            .set('Authorization', `Bearer ${u.token}`)
        )
      );

      const successes = responses.filter((r) => r.status === 201);
      const failures = responses.filter((r) => r.status === 400);

      assert.equal(successes.length, 2, 'Exactly 2 users should succeed');
      assert.equal(failures.length, 6, 'Remaining 6 users should be blocked');

      const refreshedEvent = await Event.findById(limitedEvent._id);
      assert.equal(refreshedEvent.registeredCount, 2);

      // One of the successful users cancels
      const winnerIndex = responses.findIndex((r) => r.status === 201);
      const loserIndex = responses.findIndex((r) => r.status === 400);

      const cancelRes = await request(app)
        .delete(`/api/registrations/${limitedEvent._id}`)
        .set('Authorization', `Bearer ${users[winnerIndex].token}`);
      assert.equal(cancelRes.status, 200);
      assert.equal(cancelRes.body.event.registeredCount, 1);

      // Now a previously blocked user can register for the freed seat
      const retryRes = await request(app)
        .post(`/api/registrations/${limitedEvent._id}`)
        .set('Authorization', `Bearer ${users[loserIndex].token}`);
      assert.equal(retryRes.status, 201);
      assert.equal(retryRes.body.event.registeredCount, 2);
    });
  });

  describe('Admin Moderation & Stats', () => {
    it('restricts admin routes to admins and updates stats on approve/reject', async () => {
      const { user: org, token: userToken } = await createUserAndLogin({ email: 'org@test.com' });
      const { token: adminToken } = await createUserAndLogin({ email: 'admin@test.com', role: 'admin' });

      const ev1 = await Event.create({
        title: 'Pending One',
        description: 'Pending event one description.',
        date: futureDateISO(10),
        time: '09:00',
        location: 'London, UK',
        capacity: 100,
        organizer: org._id,
        status: 'pending',
      });
      const ev2 = await Event.create({
        title: 'Pending Two',
        description: 'Pending event two description.',
        date: futureDateISO(11),
        time: '11:00',
        location: 'Berlin, Germany',
        capacity: 250,
        organizer: org._id,
        status: 'pending',
      });

      assert.equal(
        (await request(app).get('/api/admin/events/pending').set('Authorization', `Bearer ${userToken}`)).status,
        403
      );

      const statsBefore = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(statsBefore.status, 200);
      assert.equal(statsBefore.body.stats.pendingCount, 2);
      assert.equal(statsBefore.body.stats.queuedCapacity, 350);

      await request(app)
        .patch(`/api/admin/events/${ev1._id}/approve`)
        .set('Authorization', `Bearer ${adminToken}`);
      await request(app)
        .patch(`/api/admin/events/${ev2._id}/reject`)
        .set('Authorization', `Bearer ${adminToken}`);

      const statsAfter = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(statsAfter.body.stats.pendingCount, 0);
      assert.equal(statsAfter.body.stats.approvedCount, 1);
      assert.equal(statsAfter.body.stats.rejectedCount, 1);
      assert.equal(statsAfter.body.stats.queuedCapacity, 0);
    });
  });
});
