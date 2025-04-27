"use server";

import type { CreateUserDto, User } from "@haivivi/auth-sdk-ts-fetch";

import { getAuthCookie } from "@/lib/cookie/auth";

import { auth } from "src/lib/sdk";

import { toMyInfo, toSessionWithToken } from "./dto";
import type {
  LoginDto,
  LogoutDto,
  MyInfo,
  SessionWithToken,
  UpdatePasswordDto,
  UpdateProfileDto,
} from "./types";

export async function login(req: LoginDto): Promise<SessionWithToken> {
  const res = await auth.login({
    body: {
      login: req.login,
      password: req.password,
      scope: req.scope,
    },
  });

  return toSessionWithToken(res.data);
}

export async function refreshSession(key: string): Promise<SessionWithToken> {
  const res = await auth.refreshSession({
    body: { key },
  });

  return toSessionWithToken(res.data);
}

export async function logout({ key }: LogoutDto): Promise<void> {
  const authCookie = await getAuthCookie();
  await auth.logout({
    body: {
      key,
    },
    headers: {
      Authorization: `Bearer ${authCookie?.token}`,
    },
  });
}

export async function updateMyPassword({
  oldPassword,
  newPassword,
}: UpdatePasswordDto): Promise<void> {
  const authCookie = await getAuthCookie();
  await auth.updateMyPassword({
    body: {
      oldPassword,
      newPassword,
    },
    headers: {
      Authorization: `Bearer ${authCookie?.token}`,
    },
  });
}

export async function getMyInfo(): Promise<MyInfo> {
  const authCookie = await getAuthCookie();
  const res = await auth.getMyInfo({
    headers: {
      Authorization: `Bearer ${authCookie?.token}`,
    },
  });
  return toMyInfo(res.data);
}

export async function updateMyInfo(dto: UpdateProfileDto): Promise<MyInfo> {
  const authCookie = await getAuthCookie();
  const res = await auth.updateMyInfo({
    body: dto,
    headers: {
      Authorization: `Bearer ${authCookie?.token}`,
    },
  });
  return toMyInfo(res.data);
}

export async function createUser(dto: CreateUserDto): Promise<User> {
  const { data: user } = await auth.createUser({
    body: dto,
  });
  return user;
}

export async function deleteUser(userId: string): Promise<void> {
  await auth.deleteUser({ path: { userId } });
}
