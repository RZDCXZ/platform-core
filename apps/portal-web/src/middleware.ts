import type { NextRequest, NextMiddleware } from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookie } from '@/lib/cookie/auth';
import { routes } from '@/lib/routes/route';

export const middleware: NextMiddleware = async (request: NextRequest) => {
  // 检查用户是否已登录
  const authCookie = await getAuthCookie();
  if (!authCookie) {
    return NextResponse.redirect(
      new URL(
        `${routes.pages.auth.login}?redirectTo=${request.nextUrl.pathname}`,
        request.url,
      ),
    );
  }
};

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * 1. /auth/* (登录相关页面)
     * 2. /_next/static (静态文件)
     * 3. /_next/image (图片文件)
     * 4. /favicon.ico (浏览器图标)
     */
    '/((?!auth|_next/static|_next/image|favicon-light.svg|favicon-dark.svg).*)',
  ],
};
