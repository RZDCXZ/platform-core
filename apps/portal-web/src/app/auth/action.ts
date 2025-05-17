"use server";

import type { LoginByEmailDto, LogoutDto } from "@/features/auth";
import { login, refreshSession, logout as serverLogout } from "@/features/auth";
import { getPartner } from "@/features/partner";
import { makeAction } from "@/lib/action";
import type { IResponse, IResponseValidationError } from "@/types/actions";

export const loginWithEmail = makeAction(
  async ({ email, password, scope }: LoginByEmailDto) =>
    login({
      scope,
      password,
      login: email,
    }),
);

export const logout = makeAction(async ({ key }: LogoutDto) =>
  serverLogout({ key }),
);

export const findPartnerByEmailDoamin = makeAction(async (domain: string) =>
  getPartner(`loginEmailDomain:${domain}`),
);

export const refreshUserSession = makeAction(async (key: string) =>
  refreshSession(key),
);

export const register = async (_data: {
  username: string;
  email: string;
  password: string;
  // eslint-disable-next-line @typescript-eslint/require-await -- 模板遗留问题，暂时忽略
}): Promise<IResponse<string, IResponseValidationError>> => ({
  status: "success",
  code: 200,
  data: "Registration successfully",
});

export const forgotPassword = async (_data: {
  email: string;
  // eslint-disable-next-line @typescript-eslint/require-await -- 模板遗留问题，暂时忽略
}): Promise<IResponse<string, IResponseValidationError>> => ({
  status: "success",
  code: 200,
  data: "The reset password link has been sent",
});

export const resetPassword = async (_data: {
  password: string;
  confirmPassword: string;
  // eslint-disable-next-line @typescript-eslint/require-await -- 模板遗留问题，暂时忽略
}): Promise<IResponse<string, IResponseValidationError>> => ({
  status: "success",
  code: 200,
  data: "Password has been changed",
});
