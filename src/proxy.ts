import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { supabaseEnv } from "@/lib/supabase/server";

const locales = ["id", "en"];

export async function proxy(request: NextRequest) {
  // 1. Semua URL tanpa prefix bahasa diarahkan ke /id (bahasa default).
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some(
    (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`),
  );
  if (!hasLocale) {
    request.nextUrl.pathname = `/id${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }

  // 2. Refresh sesi Supabase (token kedaluwarsa) dan kirim cookie barunya.
  const { url, key } = supabaseEnv();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(toSet, headers) {
        for (const { name, value } of toSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of toSet)
          response.cookies.set(name, value, options);
        for (const [k, v] of Object.entries(headers))
          response.headers.set(k, v);
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  // Lewati aset internal, API, dan file statis (yang punya ekstensi).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
