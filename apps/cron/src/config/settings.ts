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
});
