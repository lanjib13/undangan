import { requireAdminApi } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import { weddingSettingsUpdateSchema } from "@/lib/validation/schemas";
import {
  getWeddingSettings,
  updateWeddingSettings,
} from "@/services/settings.service";

export async function GET() {
  try {
    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const settings = await getWeddingSettings();
    return jsonOk({ settings });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const body = await request.json();
    const parsed = weddingSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Pengaturan undangan tidak valid."
      );
    }

    const cleanData = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined)
    );

    const settings = await updateWeddingSettings(cleanData);
    return jsonOk({ settings });
  } catch (err) {
    return handleRouteError(err);
  }
}
