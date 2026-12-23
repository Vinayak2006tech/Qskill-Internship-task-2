require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const { seedDatabase } = require('./seedData');

const PORT = process.env.PORT || 5001;

async function startServer() {
  if (process.env.USE_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    await seedDatabase();
    console.log('Connected to in-memory MongoDB and seeded initial data');
  } else {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventsphere';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
  }

  app.listen(PORT, () => {
    console.log(`EventSphere API listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
