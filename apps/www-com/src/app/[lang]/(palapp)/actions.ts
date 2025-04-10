"use server";

import {
  createCaptchaBySms,
  deleteMe,
  login,
  loginByPhone,
  logout,
  type CreateCaptchaBySmsData as CreateCaptchaBySmsRequest,
  type LoginByPhoneData as LoginByPhoneRequest,
  type LoginData as LoginRequest,
} from "src/features/auth";

export interface LoginData {
  token: string;
  key: string;
  user: Record<string, any>;
}

export interface LoginResponse {
  error?: boolean;
  data?: LoginData;
}

export async function phoneLoginAction(
  req: LoginByPhoneRequest,
): Promise<LoginResponse> {
  try {
    const { token, key, user } = await loginByPhone(req);

    return {
      error: false,
      data: { token, key, user },
    };
  } catch (error) {
    return {
      error: true,
    };
  }
}

export async function emailLoginAction(
  req: LoginRequest,
): Promise<LoginResponse> {
  try {
    const { token, key, user } = await login(req);

    return {
      error: false,
      data: { token, key, user },
    };
  } catch (error) {
    return {
      error: true,
    };
  }
}

export interface LogoutRequest {
  token: string;
  key: string;
}

export async function logoutAction(req: LogoutRequest) {
  try {
    await logout(req);

    return {
      error: false,
    };
  } catch (error) {
    return {
      error: true,
    };
  }
}

export async function createCaptchaAction(req: CreateCaptchaBySmsRequest) {
  try {
    await createCaptchaBySms(req);

    return {
      error: false,
    };
  } catch (error) {
    return {
      error: true,
    };
  }
}

export interface DeleteMeRequest {
  token: string;
}

export async function deleteMeAction(req: DeleteMeRequest) {
  try {
    await deleteMe(req);

    return {
      error: false,
    };
  } catch (error) {
    return {
      error: true,
    };
  }
}
