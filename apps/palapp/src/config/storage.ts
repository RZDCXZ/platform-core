import { InternalAxiosRequestConfig } from 'axios';

export class Storage {
  authentication: {
    token: string;
  };
  project: {
    shortId: string;
  };
}

export const storage: Storage = new Storage();

export const injectToken = () => (config: InternalAxiosRequestConfig) => {
  const nc = { ...config };
  const token = storage.authentication?.token;
  if (token && !nc.headers['Authorization']) {
    nc.headers['Authorization'] = `Bearer ${token}`;
  }
  return nc;
};
