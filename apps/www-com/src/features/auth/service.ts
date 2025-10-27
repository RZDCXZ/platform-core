"use server";

import { auth } from "src/lib/sdk";

export const getRegionsData = async () => {
  try {
    const res = await auth.listRegions({});

    if (res.response.status !== 200) {
      throw new Error("Failed to get countries data");
    }

    return res.data;
  } catch (error) {
    return [];
  }
};

export const loginByPhone = async (req: auth.LoginByPhoneData) => {
  const res = await auth.loginByPhone(req);

  if (res.response.status !== 200) {
    throw new Error("Failed to login by phone");
  }

  return res.data;
};

export const login = async (req: auth.LoginData) => {
  const res = await auth.login(req);

  if (res.response.status !== 200) {
    throw new Error("Failed to login");
  }

  return res.data;
};

export const logout = async ({
  token,
  key,
}: {
  token: string;
  key: string;
}) => {
  const res = await auth.logout({
    body: {
      key,
    },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.response.status !== 200) {
    throw new Error("Failed to logout");
  }

  return res.data;
};

export const createCaptchaBySms = async (req: auth.CreateCaptchaBySmsData) => {
  const res = await auth.createCaptchaBySms(req);

  if (res.response.status !== 200) {
    throw new Error("Failed to create captcha by sms");
  }

  return res.data;
};

export const deleteMe = async ({ token }: { token: string }) => {
  const res = await auth.deleteMe({
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.response.status !== 200) {
    throw new Error("Failed to delete me");
  }

  return res.data;
};
