import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function applyPrivacyHeaders(response: NextResponse) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({ request });

  const isAdminRoute = pathname.startsWith("/admin");
  const isLoginRoute = pathname === "/admin/login";
  const isInvitationRoute = pathname.startsWith("/undangan/");

  if (isInvitationRoute || isAdminRoute) {
    applyPrivacyHeaders(response);
  }

  if (!isAdminRoute || isLoginRoute) {
    return response;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    const loginUrl = new URL("/admin/login", request.url);
    return applyPrivacyHeaders(NextResponse.redirect(loginUrl));
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        applyPrivacyHeaders(response);
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAdmin = user?.app_metadata?.role === "admin";
  if (!user || !isAdmin) {
    const loginUrl = new URL("/admin/login", request.url);
    return applyPrivacyHeaders(NextResponse.redirect(loginUrl));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/undangan/:path*"],
};
