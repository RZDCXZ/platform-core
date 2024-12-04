const migrateConfig = require('@repo/migrate/migrate-mongo-config');

module.exports = {
  ...migrateConfig,
  mongodb: {
    url:
      process.env['MONGO_URL'] ?? 'mongodb://localhost:27017/haivivi-aiot-dev',
  },
};
