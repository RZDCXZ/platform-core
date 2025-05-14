/* eslint-disable @typescript-eslint/no-unsafe-return -- 历史遗留问题，暂时忽略 */
/* eslint-disable @typescript-eslint/require-await -- 历史遗留问题，暂时忽略 */
/* eslint-disable @typescript-eslint/no-unnecessary-condition -- 历史遗留问题，暂时忽略 */
"use server";

import { cookies } from "next/headers";

const cookieKey = "__HAIVIVI_PORTAL__AUTHENTICATED__";

export const updateAuthCookie = async (
  data: { token: string },
  expires: Date,
) => {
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

export const getAuthCookie = async (): Promise<
  { token: string; roles: string[] } | undefined
> => {
  const authCookie = (await cookies()).get(cookieKey);
  if (authCookie) {
    return JSON.parse(authCookie.value);
  }
};
