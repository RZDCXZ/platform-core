import { redirect } from "next/navigation";

export const errorHanding = (error: unknown, response: Response) => {
  if (response.status === 401) {
    redirect("/auth/login");
  }
  return Promise.reject(
    error instanceof Error ? error : new Error(String(error)),
  );
};
