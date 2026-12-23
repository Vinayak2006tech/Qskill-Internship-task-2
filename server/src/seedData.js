const User = require('./models/User');
const Event = require('./models/Event');

function daysFromNow(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

async function seedDatabase() {
  const adminName = process.env.ADMIN_NAME || 'EventSphere Admin';
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@eventsphere.io').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
  } else if (admin.role !== 'admin') {
    admin.role = 'admin';
    await admin.save();
  }

  // Ensure a sample organizer user exists for realistic sample events
  let organizer = await User.findOne({ email: 'organizer@eventsphere.io' });
  if (!organizer) {
    organizer = await User.create({
      name: 'Alex Rivera',
      email: 'organizer@eventsphere.io',
      password: 'UserPassword123!',
      role: 'user',
    });
  }

  const existingEventsCount = await Event.countDocuments();
  if (existingEventsCount === 0) {
    await Event.insertMany([
      {
        title: 'Neon Horizons: Global Design Summit',
        description:
          'Join creative directors, product designers, and spatial computing pioneers for a full-day summit exploring glassmorphic interfaces, generative design systems, and next-generation digital experiences.',
        date: daysFromNow(14),
        time: '09:00',
        location: 'Moscone West, San Francisco, CA',
        capacity: 200,
        registeredCount: 142,
        organizer: organizer._id,
        status: 'approved',
      },
      {
        title: 'Quantum Pulse: AI & Synthwave Expo',
        description:
          'An immersive evening exhibition combining live electronic soundscapes with interactive generative AI installations and real-time visual synthesis.',
        date: daysFromNow(22),
        time: '19:30',
        location: 'Roppongi Hills, Tokyo, Japan',
        capacity: 150,
        registeredCount: 118,
        organizer: organizer._id,
        status: 'approved',
      },
      {
        title: 'Aurora Architecture & Spatial Computing',
        description:
          'Hands-on architectural workshop covering 3D spatial interfaces, ambient lighting systems, and collaborative mixed-reality environments.',
        date: daysFromNow(30),
        time: '10:00',
        location: 'The Shard, London, UK',
        capacity: 120,
        registeredCount: 88,
        organizer: admin._id,
        status: 'approved',
      },
      {
        title: 'Glass & Grid: Modern UI Systems',
        description:
          'Deep-dive workshop on scalable design tokens, accessible high-contrast typography, and responsive component architectures for modern web apps.',
        date: daysFromNow(38),
        time: '13:00',
        location: 'SoHo Design Lab, New York, NY',
        capacity: 80,
        registeredCount: 54,
        organizer: organizer._id,
        status: 'approved',
      },
      {
        title: 'Cloud-Native Architecture Live',
        description:
          'Global developer livestream covering distributed systems, atomic database transactions, and resilient edge deployments.',
        date: daysFromNow(45),
        time: '11:00',
        location: 'Virtual Livestream',
        capacity: 300,
        registeredCount: 175,
        organizer: admin._id,
        status: 'approved',
      },
      {
        title: 'Creative Directors Roundtable',
        description:
          'An intimate evening leadership roundtable discussing brand direction, experiential storytelling, and studio operations.',
        date: daysFromNow(52),
        time: '18:00',
        location: 'Salesforce Tower, San Francisco, CA',
        capacity: 40,
        registeredCount: 29,
        organizer: organizer._id,
        status: 'approved',
      },
      {
        title: 'Nordic Architecture & Sustainable Cities',
        description:
          'Symposium on low-carbon urban design, modular timber structures, and climate-resilient civic spaces.',
        date: daysFromNow(60),
        time: '13:00',
        location: 'Seattle, WA',
        capacity: 400,
        registeredCount: 0,
        organizer: organizer._id,
        status: 'pending',
      },
      {
        title: 'Quantum Computing Developer Workshop',
        description:
          'Practical developer session introducing quantum circuits, error mitigation, and hybrid cloud simulation workflows.',
        date: daysFromNow(68),
        time: '09:30',
        location: 'Boston, MA',
        capacity: 100,
        registeredCount: 0,
        organizer: organizer._id,
        status: 'pending',
      },
    ]);
  }

  return { admin, organizer };
}

module.exports = { seedDatabase };
