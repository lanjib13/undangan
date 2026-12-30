import { requireAdminApi } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { enforceWishRateLimit } from "@/lib/security/rate-limit";
import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import { wishSubmitSchema } from "@/lib/validation/schemas";
import { listAdminWishes, submitWishBySlug } from "@/services/wish.service";

export async function GET(request: Request) {
  try {
    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? 1);
    const limit = Number(url.searchParams.get("limit") ?? 20);
    const rawVisibility = url.searchParams.get("visibility");
    const visibility =
      rawVisibility === "visible" || rawVisibility === "hidden"
        ? rawVisibility
        : "all";

    const result = await listAdminWishes({ page, limit, visibility });
    return jsonOk(result);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    // SRS-WISH-04: Persistent rate limiting (5/min/IP)
    await enforceWishRateLimit(request);

    const body = await request.json();
    const parsed = wishSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Data ucapan tidak valid."
      );
    }

    // SRS-WISH-01/03: Server determines guest_id & sender name, enforces max 3 atomically
    const result = await submitWishBySlug(parsed.data.slug, parsed.data.message);
    return jsonOk(result, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
