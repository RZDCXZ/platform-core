module.exports = {
  migrationsDir: 'migrations',
  changelogCollectionName: 'changelog',
  migrationFileExtension: '.js',
  moduleSystem: 'commonjs',
  mongodb: {
    url:
      process.env['MONGO_URL'] ?? 'mongodb://localhost:27017/haivivi-auth-dev',
  },
};
