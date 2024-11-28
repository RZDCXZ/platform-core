const fs = require('fs');
const { config, up, down, status, create, database } = require('migrate-mongo');
const { settings } = require('../dist/config');
const commander = require('commander');
const path = require('path');

async function bootstrap(option, migrationFile) {
  let appDirectory = fs.realpathSync(process.cwd());
  if (path.basename(appDirectory) === 'bin') {
    appDirectory = path.dirname(appDirectory);
  }
  const migrationsDir = path.join(appDirectory, 'bin/migrations');

  const myConfig = {
    mongodb: {
      url: settings.mongo.url,
    },
    migrationsDir,
    changelogCollectionName: 'changelog',
    migrationFileExtension: '.js',
    moduleSystem: 'commonjs',
  };

  config.set(myConfig);
  const { db, client } = await database.connect();
  switch (option) {
    case 'up':
      const migrated = await up(db, client);
      migrated.forEach((fileName) => console.log('Migrated:', fileName));
      break;

    case 'down':
      const rollback = await down(db, client);
      rollback.forEach((fileName) => console.log('Rolled back:', fileName));
      break;

    case 'batch-down':
      const files = fs.readdirSync(migrationsDir).filter((file) => file.endsWith('.js'));
      const numberOfMigrations = files.length;
      for (let i = 0; i < numberOfMigrations; i++) {
        const rollback = await down(db, client);
        rollback.forEach((fileName) => console.log('Rolled back:', fileName));
      }
      break;

    case 'status':
      const migrateStatus = await status(db);
      console.log('Database migrate status:', migrateStatus);
      break;

    case 'create':
      if (typeof migrationFile !== 'string') {
        throw new TypeError('Description must be a string');
      }
      const fileName = await create(migrationFile);
      console.log('Created:', fileName);
      break;

    default:
      console.error('Invalid operations. Use up/down/status/create');
      break;
  }
  client.close();
}

const program = new commander.Command();
program.name('db-migrate');

program.option('-o, --option <string>', 'migrate-mongo operations').action((option, ...argv) => {
  bootstrap(option.option, argv[0].args[0])
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .then(() => {
      process.exit(0);
    });
});

program.parse(process.argv);
