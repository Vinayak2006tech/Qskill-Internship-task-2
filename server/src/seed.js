require('dotenv').config();
const mongoose = require('mongoose');
const { seedDatabase } = require('./seedData');

async function runSeed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventsphere';
  await mongoose.connect(uri);
  const { admin } = await seedDatabase();
  console.log(`Seed complete. Admin account: ${admin.email}`);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
