import { CreateSessionDto } from "@haivivi/auth-sdk-ts";

export const cookAdminSession = (admins = []) => {
  return admins.map((admin): CreateSessionDto => {
    return {
      //   key: `${admin.username}-session-key`,
      uid: admin.id,
      expireAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10).toISOString(),
    };
  });
};
