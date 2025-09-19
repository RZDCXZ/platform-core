import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { NextResponse } from "next/server";

import { LANGUAGES } from "./lib/i18n";
import type { NextRequest } from "next/server";

const locales = [LANGUAGES.EN, LANGUAGES.ZH];

const getLocale = (request: NextRequest) => {
  const headers = new Headers(request.headers);

  const languages = new Negotiator({
    headers: { "accept-language": headers.get("accept-language") },
  } as any).languages();
  const defaultLocale = LANGUAGES.EN;
  return match(languages, locales, defaultLocale);
};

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
