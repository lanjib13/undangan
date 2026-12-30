import { requireAdminApi } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import {
  parseBulkGuestLines,
  singleGuestCreateSchema,
} from "@/lib/validation/schemas";
import {
  bulkCreateGuests,
  createGuest,
  listGuests,
} from "@/services/guest.service";

export async function GET(request: Request) {
  try {
    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const url = new URL(request.url);
    const search = url.searchParams.get("search") ?? "";
    const page = Number(url.searchParams.get("page") ?? 1);
    const limit = Number(url.searchParams.get("limit") ?? 20);

    const result = await listGuests({ search, page, limit });
    return jsonOk(result);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const body = await request.json();

    // Bulk mode: { bulkText: string } (supports "Nama" or "Nama, 0812...")
    if (typeof body?.bulkText === "string") {
      const parsed = parseBulkGuestLines(body.bulkText);
      if (parsed.errors.length > 0) {
        return jsonError(
          400,
          "BULK_VALIDATION_ERROR",
          "Terdapat baris data tamu yang tidak valid. Tidak ada data yang disimpan.",
          { lineErrors: parsed.errors }
        );
      }

      if (parsed.validEntries.length === 0) {
        return jsonError(
          400,
          "VALIDATION_ERROR",
          "Masukkan minimal satu nama tamu."
        );
      }

      const result = await bulkCreateGuests(parsed.validEntries);
      return jsonOk(result, 201);
    }

    // Single mode: { name: string, whatsapp?: string | null }
    const parsed = singleGuestCreateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Data tamu tidak valid."
      );
    }

    const result = await createGuest(parsed.data.name, parsed.data.whatsapp);
    return jsonOk(result, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
