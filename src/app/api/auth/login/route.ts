import { isAdminRole } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import {
  createAuthServerClient,
  isSupabaseAuthConfigured,
} from "@/lib/supabase/server";
import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    if (!isSupabaseAuthConfigured()) {
      return jsonError(
        500,
        "CONFIG_ERROR",
        "Konfigurasi autentikasi server belum lengkap."
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, "VALIDATION_ERROR", "Email atau kata sandi tidak valid.");
    }

    const supabase = await createAuthServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    // SRS-AUTH-04: Generic error message without revealing which field failed
    if (error || !data.user) {
      return jsonError(401, "INVALID_CREDENTIALS", "Email atau kata sandi salah.");
    }

    if (!isAdminRole(data.user)) {
      await supabase.auth.signOut();
      return jsonError(401, "INVALID_CREDENTIALS", "Email atau kata sandi salah.");
    }

    return jsonOk({
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
