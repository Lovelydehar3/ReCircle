const path = require('node:path');
const dotenv = require('dotenv');

function loadServerEnv() {
  // Same lookup order as src/config/env.js: server/.env first, then server/src/.env.
  dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });
  dotenv.config({ path: path.resolve(__dirname, '../../src/.env'), quiet: true });
}

function getDatabaseName(uri) {
  if (typeof uri !== 'string') return '';
  const match = uri.trim().match(/^mongodb(?:\+srv)?:\/\/(?:[^@/]+@)?[^/]+\/([^?]*)/i);
  if (!match) return '';
  const raw = match[1] || '';
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function validateTestDatabase(env = process.env) {
  const mongoUri = typeof env.MONGO_URI === 'string' ? env.MONGO_URI.trim() : '';
  const testUri = typeof env.MONGO_URI_TEST === 'string' ? env.MONGO_URI_TEST.trim() : '';

  if (!testUri) {
    throw new Error('Refusing to run tests: MONGO_URI_TEST is not set.');
  }
  if (!mongoUri) {
    throw new Error('Refusing to run tests: MONGO_URI is not set.');
  }
  if (testUri === mongoUri) {
    throw new Error('Refusing to run tests: MONGO_URI_TEST must not equal MONGO_URI.');
  }

  const dbName = getDatabaseName(testUri);
  if (!dbName) {
    throw new Error('Refusing to run tests: MONGO_URI_TEST must include a database name.');
  }
  if (!dbName.endsWith('_test')) {
    throw new Error(`Refusing to run tests: test database name "${dbName}" must end with _test.`);
  }

  return testUri;
}

module.exports = { loadServerEnv, getDatabaseName, validateTestDatabase };
