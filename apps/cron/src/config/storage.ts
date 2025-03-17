export class Storage {
  authentication?: {
    token: string;
  };
}

export const storage: Storage = new Storage();

export const injectFetchToken = () => (request: Request) => {
  const token = storage.authentication?.token;
  if (token && !request.headers.has('Authorization')) {
    request.headers.set('Authorization', `Bearer ${token}`);
  }
  return request;
};
