import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { isSupabaseConfigured } from "@/lib/env";
import { canAccessAdmin, can } from "@/lib/permissions/can";
import type { CurrentUser } from "@/lib/auth/session";

/**
 * Middleware gate for /admin.
 *
 * Enforces access at the edge so unauthenticated or unauthorized requests
 * never reach an admin page render. Falls back to allowing the request when
 * Supabase is not configured (dev without env vars) — the per-page server
 * guards (`requireAdmin`) remain the backstop.
 *
 * Session refresh: we read the session from cookies and set refreshed auth
 * cookies on the response so Supabase Auth sessions stay alive across server
 * renders.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only protect /admin and its sub-routes.
  if (!pathname.startsWith("/admin")) return NextResponse.next();

  // Not configured yet — let the page-level guards handle it.
  if (!isSupabaseConfigured()) return NextResponse.next();

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components cannot mutate cookies; ignore.
          }
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // Resolve the user's permissions (cheap: profiles + roles lookups).
  // If we can't resolve permissions, fall back to letting page guards decide.
  let subject: { isActive: boolean; permissions: readonly string[] } | null =
    null;
  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_active")
      .eq("id", user.id)
      .maybeSingle();

    const isActive = profile?.is_active ?? false;
    if (!isActive) {
      const url = request.nextUrl.clone();
      url.pathname = "/no-access";
      return NextResponse.redirect(url);
    }

    const { data: userRoles } = await supabase
      .from("user_roles")
      .select("role_id")
      .eq("user_id", user.id);

    const activeRoleIds = (userRoles ?? []).map((row) => row.role_id);
    if (activeRoleIds.length === 0) {
      const url = request.nextUrl.clone();
      url.pathname = "/no-access";
      return NextResponse.redirect(url);
    }

    const { data: rolePermissions } = await supabase
      .from("role_permissions")
      .select("permission_id")
      .in("role_id", activeRoleIds);

    const { data: permissions } = await supabase
      .from("permissions")
      .select("key")
      .in(
        "id",
        [...new Set((rolePermissions ?? []).map((row) => row.permission_id))],
      );

    subject = {
      isActive: true,
      permissions: (permissions ?? []).map((row) => row.key),
    };
  } catch {
    // If permission lookup fails, fall back to page-level guards.
  }

  if (subject && !canAccessAdmin(subject)) {
    const url = request.nextUrl.clone();
    url.pathname = "/no-access";
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
