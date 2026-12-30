import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import { guestUpdateSchema } from "@/lib/validation/schemas";
import {
  deleteGuest,
  getGuestById,
  updateGuestName,
} from "@/services/guest.service";

const uuidSchema = z.string().uuid("ID tamu tidak valid.");

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError(400, "VALIDATION_ERROR", "ID tamu tidak valid.");
    }

    const guest = await getGuestById(id);
    if (!guest) {
      return jsonError(404, "NOT_FOUND", "Data tamu tidak ditemukan.");
    }

    return jsonOk({ guest });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError(400, "VALIDATION_ERROR", "ID tamu tidak valid.");
    }

    const body = await request.json();
    const parsed = guestUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Nama tamu tidak valid."
      );
    }

    const guest = await updateGuestName(
      id,
      parsed.data.name,
      parsed.data.whatsapp
    );
    return jsonOk({ guest });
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
      return jsonError(400, "VALIDATION_ERROR", "ID tamu tidak valid.");
    }

    await deleteGuest(id);
    return jsonOk({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
