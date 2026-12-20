const dns = require('node:dns');
const env = require('./config/env');

if (env.dnsServers.length > 0) {
  dns.setServers(env.dnsServers);
}
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');

async function start() {
  try {
    await connectDB();
    console.log('MongoDB connected');
  } catch (err) {
    console.error(`Failed to connect to MongoDB: ${err.message}`);
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(`ReCircle API listening on port ${env.port}`);
  });

  async function shutdown(signal) {
    console.log(`${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
