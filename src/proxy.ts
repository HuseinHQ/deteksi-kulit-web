import { type NextRequest, NextResponse } from "next/server";

const locales = ["id", "en"];

// Semua URL tanpa prefix bahasa diarahkan ke /id (bahasa default).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some(
    (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`),
  );
  if (hasLocale) return;

  request.nextUrl.pathname = `/id${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Lewati aset internal, API, dan file statis (yang punya ekstensi).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
