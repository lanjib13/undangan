import "server-only";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/utils/api-response";
import type { DashboardStats } from "@/types/api";
import { listGuests } from "./guest.service";
import { listAdminWishes } from "./wish.service";

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const [totalGuests, totalWishes, recentGuestsRes, recentWishesRes] =
      await Promise.all([
        prisma.guest.count(),
        prisma.wish.count(),
        listGuests({ page: 1, limit: 5 }),
        listAdminWishes({ page: 1, limit: 5, visibility: "all" }),
      ]);

    return {
      totalGuests,
      totalWishes,
      recentGuests: recentGuestsRes.items,
      recentWishes: recentWishesRes.items,
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(500, "DATABASE_ERROR", "Gagal memuat statistik dashboard.");
  }
}
