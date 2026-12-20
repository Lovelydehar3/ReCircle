const mongoose = require('mongoose');
const { loadServerEnv, validateTestDatabase } = require('./testEnv');

async function connectTestDb() {
  loadServerEnv();
  const uri = validateTestDatabase(process.env);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  const models = Object.values(mongoose.models);
  await Promise.all(models.map((model) => model.init()));
  return mongoose.connection;
}

async function clearTestDb() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

async function disconnectTestDb() {
  await mongoose.disconnect();
}

module.exports = { connectTestDb, clearTestDb, disconnectTestDb };
