import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import { wishVisibilitySchema } from "@/lib/validation/schemas";
import { deleteWish, updateWishVisibility } from "@/services/wish.service";

const uuidSchema = z.string().uuid("ID ucapan tidak valid.");

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError(400, "VALIDATION_ERROR", "ID ucapan tidak valid.");
    }

    const body = await request.json();
    const parsed = wishVisibilitySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        "Status visibilitas ucapan tidak valid."
      );
    }

    const wish = await updateWishVisibility(id, parsed.data.is_visible);
    return jsonOk({ wish });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError(400, "VALIDATION_ERROR", "ID ucapan tidak valid.");
    }

    await deleteWish(id);
    return jsonOk({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
