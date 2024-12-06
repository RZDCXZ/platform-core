import { env } from './env';

export const settings = env({
  port: 9527,
  prefix: '/pms/v1',
  mqtt: {
    url: 'mqtt://localhost:1883',
    username: 'admin',
    password: 'admin',
    group: 'haivivi',
    prefix: 'haivivi/',
    clientId: 'pms_server_' + Math.random().toString(16).substring(2, 10),
    keepalive: 20,
    reconnectPeriod: 1000,
    resubscribe: true,
  },
  mongo: {
    url: 'mongodb://localhost:27017/haivivi-local',
    testBaseUrl: 'mongodb://localhost:27017',
  },
  memcached: {
    url: 'localhost:11211',
  },
  redis: {
    host: 'localhost',
  },
  swagger: {
    username: 'admin',
    password: 'Hai12345',
  },
  init: {
    bu: 'bubblepal',
  },
  auth: {
    endpoint: 'https://api.platform-core-38.uat.haivivi.com',
  },
  pal: {
    endpoint: 'https://api.platform-core-38.uat.haivivi.com',
  },
  aiot: {
    endpoint: 'https://api.platform-core-38.uat.haivivi.com',
    project: {
      key: 'bubblepal',
    },
  },
  authentication: {
    key: 'root-session-key',
  },
  access: {
    control: {
      file: 'access.yaml',
      watch: false,
    },
  },
  json: {
    limit: '200kb',
  },
});
