import "server-only";
import { cache } from "react";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { MAX_WISHES_PER_GUEST } from "@/lib/validation/schemas";
import {
  toPublicGalleryItem,
  toPublicSettings,
  type PublicInvitationPayload,
  type PublicSettings,
} from "@/types/api";
import { listGallery } from "./gallery.service";
import { getWeddingSettings } from "./settings.service";

export const FALLBACK_PUBLIC_SETTINGS: PublicSettings = {
  groomName: "Muhammad Reza Pratama, S.E.",
  brideName: "Aisyah Nurul Hasanah, S.Pd.",
  groomParents: "Putra Kedua dari Bapak H. Ahmad Zaini & Ibu Hj. Siti Khosyiah",
  brideParents: "Putri Pertama dari Bapak H. Ihsanul Kirom & Ibu Hj. Muhibah",
  groomDescription:
    "Lahir dan tumbuh di Jakarta dalam keluarga yang menjunjung nilai kesederhanaan dan kebersamaan.",
  brideDescription:
    "Pribadi lembut yang menapaki hidup dengan ketulusan, rasa syukur, dan doa kedua orang tua.",
  groomPhoto: "/images/groom-dummy.jpg",
  bridePhoto: "/images/bride-dummy.jpg",
  quoteText:
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
  quoteSource: "QS. Ar-Rum Ayat 21",
  invitationText:
    "Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Dengan memohon rahmat dan ridha-Nya, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir serta memberikan doa restu pada ikatan suci pernikahan kami.",
  closingText:
    "Kehadiran serta doa tulus Bapak/Ibu/Saudara/i menjadi keberkahan dan kebahagiaan yang tak ternilai bagi langkah awal kami membangun rumah tangga yang sakinah, mawaddah, warahmah.",
  akadAt: "2027-06-20T01:00:00.000Z",
  receptionAt: "2027-06-20T04:00:00.000Z",
  timezone: "Asia/Jakarta",
  akadVenue: "Masjid Agung Al-Azhar",
  akadAddress: "Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan",
  akadMapsUrl: "https://maps.google.com/?q=-6.2349,106.7991",
  receptionVenue: "Pendopo Botani Sanctuary",
  receptionAddress: "Jl. Kemang Timur No. 28, Mampang Prapatan, Jakarta Selatan",
  receptionMapsUrl: "https://maps.google.com/?q=-6.2654,106.8195",
  coverImage: "/images/cover-sacred.jpg",
  musicUrl: "https://youtu.be/-T224EbEZpU?si=gDCmyjctzF56PMd8",
  giftEnabled: true,
  giftTitle: "Tanda Kasih",
  giftDescription:
    "Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila memberi merupakan ungkapan tanda kasih, Anda dapat menyalurkannya secara cashless melalui informasi di bawah ini.",
  giftBankAccounts: [
    {
      bankName: "Bank Syariah Indonesia (BSI)",
      accountNumber: "7182930456",
      accountHolder: "Muhammad Reza Pratama",
    },
    {
      bankName: "Bank Central Asia (BCA)",
      accountNumber: "5420819273",
      accountHolder: "Aisyah Nurul Hasanah",
    },
  ],
  giftQrImage: "/images/qris-dummy.svg",
  giftQrLabel: "QRIS a.n. Reza & Aisyah",
  giftAddress:
    "Kediaman Mempelai Putri — Jl. Kemang Timur No. 28, RT 04/RW 02, Jakarta Selatan 12730",
  wishOrder: "desc",
};

export const getPublicCoverSettings = cache(async (): Promise<PublicSettings> => {
  if (!isDatabaseConfigured()) {
    return FALLBACK_PUBLIC_SETTINGS;
  }

  try {
    const row = await getWeddingSettings();
    return toPublicSettings(row);
  } catch {
    return FALLBACK_PUBLIC_SETTINGS;
  }
});

export const getPublicLandingGallery = cache(async () => {
  if (!isDatabaseConfigured()) {
    return [];
  }

  try {
    const rows = await listGallery();
    return rows.map(toPublicGalleryItem);
  } catch {
    return [];
  }
});

export const getPersonalInvitation = cache(async (
  slug: string
): Promise<PublicInvitationPayload | null> => {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const normalizedSlug = slug.trim();
  if (!normalizedSlug || !/^[a-z0-9-]+$/.test(normalizedSlug)) {
    return null;
  }

  const guest = await prisma.guest.findUnique({
    where: { slug: normalizedSlug },
    select: {
      id: true,
      name: true,
      _count: { select: { wishes: true } },
    },
  });

  if (!guest) {
    return null;
  }

  const [settingsRow, galleryRows] = await Promise.all([
    getWeddingSettings(),
    listGallery(),
  ]);

  const remainingWishes = Math.max(0, MAX_WISHES_PER_GUEST - guest._count.wishes);

  return {
    guestName: guest.name,
    remainingWishes,
    maxWishes: MAX_WISHES_PER_GUEST,
    settings: toPublicSettings(settingsRow),
    gallery: galleryRows.map(toPublicGalleryItem),
  };
});
