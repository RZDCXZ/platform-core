import {
  NextResponse,
  type NextMiddleware,
  type NextRequest,
} from "next/server";

import dayjs from "./dayjs-config";
import { getAuthCookie, updateAuthCookie } from "./lib/cookie/auth";
import { routes } from "./lib/route";

const AUTH_ENDPOINT = process.env?.["AUTH_ENDPOINT"] || "";

export const middleware: NextMiddleware = async (request: NextRequest) => {
  const authCookie = await getAuthCookie();
  if (!authCookie) {
    return NextResponse.redirect(
      new URL(
        `${routes.pages.auth.login}?redirectTo=${request.nextUrl.pathname}`,
        request.url,
      ),
    );
  }

  const { sessionKey, tokenExpireAt } = authCookie;
  if (dayjs().isAfter(dayjs(tokenExpireAt).subtract(10, "minutes"))) {
    const sessionRes = await fetch(`${AUTH_ENDPOINT}/auth/v1/me/@refresh`, {
      method: "POST",
      body: JSON.stringify({ key: sessionKey }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    const session = await sessionRes.json();
    await updateAuthCookie(
      {
        token: session.token,
        sessionKey: session.key,
        tokenExpireAt: session.tokenExpireAt,
      },
      dayjs(session.expireAt).toDate(),
    );
  }

  return NextResponse.next();
};

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * 1. /auth/* (登录相关页面)
     * 2. /_next/static (静态文件)
     * 3. /_next/image (图片文件)
     * 4. /favicon.ico (浏览器图标)
     * 5. /api/auth/* (登录相关接口)
     */
    "/((?!api/auth|auth|_next/static|_next/image|favicon-light.svg|favicon-dark.svg).*)",
  ],
};
