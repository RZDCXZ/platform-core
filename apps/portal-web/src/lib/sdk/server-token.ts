import { settings } from "@/config";
import dayjs from "@/dayjs-config";
import { type SessionWithToken } from "@/features/auth";

// 内存缓存
interface TokenCache {
  token: string;
  expiresAt: Date;
}

// 使用 Node.js 全局对象存储 token 缓存
declare global {
  // eslint-disable-next-line no-var -- 允许使用 var 声明全局变量
  var tokenCache: TokenCache | undefined;
}

// 获取 token 的函数
async function getTokenFromServer(): Promise<string> {
  // 检查内存中是否有有效的 token
  if (
    global.tokenCache &&
    dayjs(global.tokenCache.expiresAt).isAfter(dayjs())
  ) {
    return global.tokenCache.token;
  }

  // 如果没有缓存或者缓存的 token 已过期，刷新 token
  const res = await fetch(
    `${settings.auth.endpoint.replace(/\/+$/, "")}/auth/v1/me/@refresh`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        key: settings.authentication.key,
      }),
    },
  );
  if (!res.ok) {
    throw new Error(
      `Failed to refresh token: ${String(res.status)} ${await res.text()}`,
    );
  }
  const data = (await res.json()) as SessionWithToken;

  // 计算过期时间，提前 10 分钟过期以确保安全
  const expiresAt = dayjs(data.tokenExpireAt).subtract(10, "minutes").toDate();

  // 将 token 存储在内存中
  global.tokenCache = {
    token: data.token,
    expiresAt,
  };

  return data.token;
}

export const injectFetchToken = () => async (request: Request) => {
  if (!request.headers.has("Authorization")) {
    const token = await getTokenFromServer();
    request.headers.set("Authorization", `Bearer ${token}`);
  }
  return request;
};
