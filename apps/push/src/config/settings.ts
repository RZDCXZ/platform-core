import { env } from './env';

export const settings = env({
  port: 9527,
  prefix: '/push/v1',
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
    endpoint: 'https://api.v18.uat.haivivi.com',
  },
  pal: {
    endpoint: 'https://api.v18.uat.haivivi.com',
  },
  pms: {
    endpoint: 'https://api.v18.uat.haivivi.com',
  },
  aiot: {
    endpoint: 'https://api.v18.uat.haivivi.com',
    project: {
      key: 'bubblepal.haivivi.cn',
    },
  },
  portal: {
    endpoint: 'https://api.v18.uat.haivivi.com',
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
