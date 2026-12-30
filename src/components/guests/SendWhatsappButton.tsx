"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsappShareUrl } from "@/lib/utils/whatsapp";

export function SendWhatsappButton({
  whatsapp,
  guestName,
  slug,
}: {
  whatsapp: string | null;
  guestName: string;
  slug: string;
}) {
  if (!whatsapp) return null;

  function handleClick() {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const invitationUrl = `${origin}/undangan/${slug}`;
    const url = buildWhatsappShareUrl({
      whatsapp: whatsapp!,
      guestName,
      invitationUrl,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/35 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
    >
      <MessageCircle className="h-3.5 w-3.5" />
      Kirim WA
    </button>
  );
}
