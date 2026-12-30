import { requireAdminApi } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { createAuthServerClient } from "@/lib/supabase/server";
import { handleRouteError, jsonOk } from "@/lib/utils/api-response";

export async function POST(request: Request) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const supabase = await createAuthServerClient();
    await supabase.auth.signOut();

    return jsonOk({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
