"use server";

import { cookies } from "next/headers";

const cookieKey = "__HAIVIVI_PORTAL__AUTHENTICATED__";

interface AuthCookie {
  token: string;
  sessionKey: string;
  tokenExpireAt: Date;
}

export const updateAuthCookie = async (data: AuthCookie, expires: Date) => {
  if (!data) {
    (await cookies()).delete(cookieKey);
    return;
  }
  (await cookies()).set({
    name: cookieKey,
    value: JSON.stringify(data),
    expires,
  });
};

export const clearAuthCookie = async () => {
  (await cookies()).delete(cookieKey);
};

export const getAuthCookie = async (): Promise<AuthCookie | undefined> => {
  const authCookie = (await cookies()).get(cookieKey);
  if (authCookie) {
    return JSON.parse(authCookie.value);
  }
};
