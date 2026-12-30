export function normalizeWhatsappNumber(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Reject letters or unexpected symbols
  if (!/^[+\d\s\-()]+$/.test(trimmed)) {
    throw new Error(
      "Nomor WhatsApp hanya boleh berisi angka, spasi, +, -, atau tanda kurung."
    );
  }

  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  }

  if (digits.length < 9 || digits.length > 15) {
    throw new Error("Nomor WhatsApp harus terdiri dari 9 hingga 15 digit.");
  }

  return digits;
}

export function formatWhatsappDisplay(
  digits: string | null | undefined
): string {
  if (!digits) return "—";
  const clean = digits.replace(/\D/g, "");
  if (clean.startsWith("62") && clean.length >= 10) {
    const rest = clean.slice(2);
    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 7);
    const p3 = rest.slice(7);
    return `+62 ${p1}-${p2}${p3 ? `-${p3}` : ""}`;
  }
  return `+${clean}`;
}

export function buildWhatsappShareUrl({
  whatsapp,
  guestName,
  invitationUrl,
  coupleName,
}: {
  whatsapp: string;
  guestName: string;
  invitationUrl: string;
  coupleName?: string;
}): string {
  const digits = whatsapp.replace(/\D/g, "");
  const pair = coupleName?.trim() || "Kami";
  const message = [
    `Assalamu'alaikum Warahmatullahi Wabarakatuh`,
    ``,
    `Kepada Yth.`,
    `*${guestName}*`,
    ``,
    `Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan ${pair}.`,
    ``,
    `Berikut tautan undangan digital pribadi Anda:`,
    invitationUrl,
    ``,
    `Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.`,
    ``,
    `Wassalamu'alaikum Warahmatullahi Wabarakatuh`,
  ].join("\n");

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
