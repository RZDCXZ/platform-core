import { env } from './env';

export const settings = env({
  port: 9527,
  prefix: '/portal/v1',
  mqtt: {
    url: 'mqtt://localhost:1883',
    username: 'admin',
    password: 'admin',
    group: 'haivivi',
    prefix: 'haivivi/',
    clientId: 'portal_server_' + Math.random().toString(16).substring(2, 10),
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
    endpoint: 'https://api.v16.uat.haivivi.com',
  },
  pal: {
    endpoint: 'https://api.v16.uat.haivivi.com',
  },
  pms: {
    endpoint: 'https://api.v16.uat.haivivi.com',
  },
  aiot: {
    endpoint: 'https://api.v16.uat.haivivi.com',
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
  roles:
    'biz:user,biz:bubblepal-user,sys:root,sys:service,sys:pal-admin,sys:pms-admin,biz:bubblepal-csr,biz:work-report-admin,biz:work-report-viewer,biz:www-editor,biz:work-stock-admin,biz:work-stock-viewer,biz:work-stock-editor,biz:pal-editor,biz:resource-editor,hvv.mp:biz:user,hvv.pwc:admin,hvv.pwc:editor,hvv.pwc:viewer,hvv.pm:admin,hvv.pm:editor,hvv.pm:viewer,hvv.pp:admin,hvv.pp:editor,hvv.pp:viewer',
});
