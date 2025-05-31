import { redirect } from "next/navigation";

export const errorHanding = (error: unknown, response: Response) => {
  if (response.status === 401) {
    redirect("/auth/login");
  }
  // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- 这里需要 reject error，而不是 response
  return Promise.reject(error);
};
