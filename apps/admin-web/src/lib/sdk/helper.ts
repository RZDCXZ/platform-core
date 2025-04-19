import { getToken, removeSession, removeSessionKey } from 'src/services';

export const injectFetchToken = () => async (request: Request) => {
  const token = getToken();
  if (token && !request.headers.has('Authorization')) {
    request.headers.set('Authorization', `Bearer ${token}`);
  }
  return request;
};

export const errorHanding = (error: unknown, response: Response, request: Request) => {
  if (response && response.status === 401) {
    removeSession();
    removeSessionKey();
    window.location.href = '/login';
  }
  return Promise.reject(error);
};
