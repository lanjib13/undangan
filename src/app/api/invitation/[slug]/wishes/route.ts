import { handleRouteError, jsonOk } from "@/lib/utils/api-response";
import { listPublicWishesForSlug } from "@/services/wish.service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? 1);
    const limit = Number(url.searchParams.get("limit") ?? 20);

    const data = await listPublicWishesForSlug(slug, page, limit);
    return jsonOk(data, 200, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
