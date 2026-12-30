import { requireAdminApi } from "@/lib/auth/admin";
import { handleRouteError, jsonOk } from "@/lib/utils/api-response";
import { getDashboardStats } from "@/services/dashboard.service";

export async function GET() {
  try {
    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const stats = await getDashboardStats();
    return jsonOk(stats);
  } catch (err) {
    return handleRouteError(err);
  }
}
