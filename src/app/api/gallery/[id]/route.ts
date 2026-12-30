import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import { galleryUpdateSchema } from "@/lib/validation/schemas";
import {
  deleteGalleryItem,
  updateGalleryItem,
} from "@/services/gallery.service";

const uuidSchema = z.string().uuid("ID foto tidak valid.");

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
      return jsonError(400, "VALIDATION_ERROR", "ID foto tidak valid.");
    }

    const body = await request.json();
    const parsed = galleryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Data galeri tidak valid."
      );
    }

    const cleanData = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined)
    );
    const item = await updateGalleryItem(id, cleanData);
    return jsonOk({ item });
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
      return jsonError(400, "VALIDATION_ERROR", "ID foto tidak valid.");
    }

    await deleteGalleryItem(id);
    return jsonOk({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
