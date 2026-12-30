import "server-only";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import type { NextResponse } from "next/server";
import {
  createAuthServerClient,
  isSupabaseAuthConfigured,
} from "@/lib/supabase/server";
import { jsonError } from "@/lib/utils/api-response";

export function isAdminRole(user: User | null): boolean {
  if (!user) return false;
  return user.app_metadata?.role === "admin";
}

export async function getCurrentSessionUser(): Promise<User | null> {
  if (!isSupabaseAuthConfigured()) {
    return null;
  }
  try {
    const supabase = await createAuthServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireAdminApi(): Promise<
  { user: User; error: null } | { user: null; error: NextResponse }
> {
  if (!isSupabaseAuthConfigured()) {
    return {
      user: null,
      error: jsonError(
        500,
        "CONFIG_ERROR",
        "Konfigurasi autentikasi server belum lengkap."
      ),
    };
  }

  const user = await getCurrentSessionUser();
  if (!user) {
    return {
      user: null,
      error: jsonError(401, "UNAUTHORIZED", "Silakan login terlebih dahulu."),
    };
  }

  if (!isAdminRole(user)) {
    return {
      user: null,
      error: jsonError(403, "FORBIDDEN", "Akses khusus admin."),
    };
  }

  return { user, error: null };
}

export async function requireAdminPage(): Promise<User> {
  const user = await getCurrentSessionUser();
  if (!user || !isAdminRole(user)) {
    redirect("/admin/login");
  }
  return user;
}
