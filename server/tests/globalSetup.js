const { loadServerEnv, validateTestDatabase } = require('./helpers/testEnv');

module.exports = async () => {
  loadServerEnv();
  validateTestDatabase(process.env);
};
