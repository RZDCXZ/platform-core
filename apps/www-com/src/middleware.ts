import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { NextResponse } from "next/server";

import type { NextRequest } from "next/server";

const locales = ["en", "zh"];

const getLocale = (request: NextRequest) => {
  const headers = new Headers(request.headers);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- Headers constructor is not type-safe
  const languages = new Negotiator({
    headers: { "accept-language": headers.get("accept-language") },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Negotiator is not type-safe
  } as any).languages();
  const defaultLocale = "en";
  return match(languages, locales, defaultLocale);
};
// eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- 返回 void 是合理的，因为某些情况下不需要返回 NextResponse
export function middleware(request: NextRequest): NextResponse | void {
  // Check if there is any supported locale in the pathname
  const { pathname } = request.nextUrl;
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );

  if (pathnameHasLocale) return;

  // Redirect if there is no locale
  const locale = getLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname}`;
  // e.g. incoming request is /products
  // The new URL is now /en/products
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|assets|robots.txt).*)",
  ],
};
