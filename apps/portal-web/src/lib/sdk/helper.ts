import { redirect } from 'next/navigation';

export const errorHanding = (
  error: unknown,
  response: Response,
  request: Request,
) => {
  if (response && response.status === 401) {
    redirect('/auth/login');
  }
  return Promise.reject(error);
};
