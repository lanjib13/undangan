import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import { getPersonalInvitation } from "@/services/invitation.service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const invitation = await getPersonalInvitation(slug);

    if (!invitation) {
      return jsonError(404, "NOT_FOUND", "Undangan tidak ditemukan.");
    }

    return jsonOk(invitation, 200, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
