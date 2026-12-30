import Link from "next/link";
import { BotanicalSprig } from "@/components/invitation/BotanicalOrnaments";

export default function InvitationNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-sage p-6">
      <div className="w-full max-w-md rounded-[28px] border-2 border-white/80 bg-ivory px-8 py-12 text-center shadow-2xl">
        <BotanicalSprig className="mx-auto mb-3 h-8 w-24 text-sage/75" />
        <p className="text-xs font-medium uppercase tracking-[0.26em] text-taupe">
          404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-forest">
          Undangan tidak ditemukan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Tautan undangan yang Anda buka tidak valid atau sudah tidak tersedia.
          Pastikan Anda membuka link pribadi yang dikirimkan oleh pemilik acara.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center rounded-full bg-sage px-6 py-2.5 text-sm font-medium text-white transition hover:bg-sage-dark"
        >
          Kembali ke Sampul
        </Link>
      </div>
    </main>
  );
}
