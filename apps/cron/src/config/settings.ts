import { env } from './env';

export const settings = env({
  port: 9527,
  redis: {
    host: 'localhost',
  },
  accessCredentials: {
    user: 'admin',
    password: 'Hai12345',
  },
  auth: {
    endpoint: 'https://api.v17.uat.haivivi.com',
  },
  pal: {
    endpoint: 'https://api.v17.uat.haivivi.com',
  },
  authentication: {
    key: 'root-session-key',
  },
});
