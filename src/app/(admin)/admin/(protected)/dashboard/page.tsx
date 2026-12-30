import Link from "next/link";
import { Users, MessageSquareHeart, UserPlus, ArrowRight } from "lucide-react";
import { CopyLinkButton } from "@/components/guests/CopyLinkButton";
import { Card } from "@/components/ui/Card";
import { formatRelativeDate } from "@/lib/utils/date";
import { getDashboardStats } from "@/services/dashboard.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest">
            Dashboard
          </h1>
          <p className="text-sm text-muted">
            Ringkasan daftar tamu dan ucapan undangan pernikahan Anda.
          </p>
        </div>

        <Link
          href="/admin/guests/create"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-sage px-5 py-2.5 text-sm font-medium text-white transition hover:bg-sage-dark"
        >
          <UserPlus className="h-4 w-4" />
          Tambah Tamu
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                Total Tamu
              </p>
              <p className="mt-2 font-serif text-4xl font-semibold text-forest">
                {stats.totalGuests}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-mist text-forest">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                Total Ucapan
              </p>
              <p className="mt-2 font-serif text-4xl font-semibold text-forest">
                {stats.totalWishes}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-mist text-forest">
              <MessageSquareHeart className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 5 Recent Guests */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Tamu Terbaru
            </h2>
            <Link
              href="/admin/guests"
              className="inline-flex items-center gap-1 text-xs font-medium text-sage hover:text-forest"
            >
              Lihat semua
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentGuests.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">
              Belum ada tamu yang ditambahkan.
            </p>
          ) : (
            <ul className="divide-y divide-border-soft">
              {stats.recentGuests.map((guest) => (
                <li
                  key={guest.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-forest">
                      {guest.name}
                    </p>
                    <p className="truncate text-xs text-muted">
                      /undangan/{guest.slug}
                    </p>
                  </div>
                  <CopyLinkButton slug={guest.slug} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* 5 Recent Wishes */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Ucapan Terbaru
            </h2>
            <Link
              href="/admin/wishes"
              className="inline-flex items-center gap-1 text-xs font-medium text-sage hover:text-forest"
            >
              Moderasi
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentWishes.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">
              Belum ada ucapan dari tamu.
            </p>
          ) : (
            <ul className="divide-y divide-border-soft">
              {stats.recentWishes.map((wish) => (
                <li key={wish.id} className="space-y-1 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-forest">
                      {wish.guestName}
                    </span>
                    <div className="flex shrink-0 items-center gap-2">
                      {!wish.isVisible && (
                        <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-medium text-taupe">
                          Disembunyikan
                        </span>
                      )}
                      <span className="text-[11px] text-muted">
                        {formatRelativeDate(wish.createdAt)}
                      </span>
                    </div>
                  </div>
                  <p className="line-clamp-2 break-words text-xs leading-relaxed text-muted">
                    {wish.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
