import { existsSync } from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

for (const filename of [".env.local", ".env"]) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (existsSync(fullPath)) {
    process.loadEnvFile(fullPath);
  }
}

const prisma = new PrismaClient();

const DEFAULT_SETTINGS_DATA = {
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
  coverImage: "/images/cover-sacred.jpg",
  musicUrl: "https://youtu.be/-T224EbEZpU?si=gDCmyjctzF56PMd8",
  quoteText:
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
  quoteSource: "QS. Ar-Rum Ayat 21",
  invitationText:
    "Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Dengan memohon rahmat dan ridha-Nya, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir serta memberikan doa restu pada ikatan suci pernikahan kami.",
  closingText:
    "Kehadiran serta doa tulus Bapak/Ibu/Saudara/i menjadi keberkahan dan kebahagiaan yang tak ternilai bagi langkah awal kami membangun rumah tangga yang sakinah, mawaddah, warahmah.",
  akadAt: new Date("2027-06-20T01:00:00.000Z"), // 08:00 WIB
  receptionAt: new Date("2027-06-20T04:00:00.000Z"), // 11:00 WIB
  timezone: "Asia/Jakarta",
  akadVenue: "Masjid Agung Al-Azhar",
  akadAddress: "Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan",
  akadMapsUrl: "https://maps.google.com/?q=-6.2349,106.7991",
  receptionVenue: "Pendopo Botani Sanctuary",
  receptionAddress: "Jl. Kemang Timur No. 28, Mampang Prapatan, Jakarta Selatan",
  receptionMapsUrl: "https://maps.google.com/?q=-6.2654,106.8195",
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
    {
      bankName: "DANA",
      accountNumber: "081234567890",
      accountHolder: "Aisyah Nurul Hasanah",
    },
  ],
  giftQrImage: "/images/qris-dummy.svg",
  giftQrLabel: "QRIS a.n. Reza & Aisyah",
  giftAddress:
    "Kediaman Mempelai Putri — Jl. Kemang Timur No. 28, RT 04/RW 02, Jakarta Selatan 12730 (Penerima: Aisyah Nurul Hasanah)",
  wishOrder: "desc" as const,
};

const DUMMY_GALLERY = [
  {
    imageUrl: "/images/gallery-1.jpg",
    caption: "Simbol ikatan suci yang insyaAllah senantiasa terjaga dalam doa.",
    sortOrder: 0,
  },
  {
    imageUrl: "/images/gallery-2.jpg",
    caption: "Ruang hening tempat dua janji suci dipertemukan.",
    sortOrder: 1,
  },
  {
    imageUrl: "/images/gallery-3.jpg",
    caption: "Kehangatan jamuan sederhana bersama keluarga tercinta.",
    sortOrder: 2,
  },
  {
    imageUrl: "/images/gallery-4.jpg",
    caption: "Melangkah bersama menuju rumah tangga yang penuh ketenteraman.",
    sortOrder: 3,
  },
  {
    imageUrl: "/images/gallery-5.jpg",
    caption: "Buket mawar putih dan eucalyptus yang harum dalam cahaya senja.",
    sortOrder: 4,
  },
  {
    imageUrl: "/images/gallery-6.jpg",
    caption: "Pelataran taman bernuansa hangat tempat doa dan tawa menyatu.",
    sortOrder: 5,
  },
];

const DUMMY_GUESTS = [
  { name: "Lanjib", whatsapp: "6281234567803", slug: "lanjib-sakral01" },
  { name: "Budi Santoso", whatsapp: "6281234567801", slug: "budi-santoso-sakral02" },
  { name: "Siti Aminah & Keluarga", whatsapp: "6281234567802", slug: "siti-aminah-sakral03" },
  { name: "Dr. Hendra Wijaya", whatsapp: "6281234567804", slug: "hendra-wijaya-sakral04" },
  { name: "Nadia Putri", whatsapp: "6281234567805", slug: "nadia-putri-sakral05" },
];

const DUMMY_WISHES = [
  {
    slug: "budi-santoso-sakral02",
    message:
      "Barakallahu laka wa baraka 'alaika wa jama'a bainakuma fii khair. Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.",
  },
  {
    slug: "siti-aminah-sakral03",
    message:
      "Selamat menempuh hidup baru Reza & Aisyah. Semoga selalu dilimpahi keberkahan, ketenangan hati, dan keturunan yang saleh dan salehah.",
  },
  {
    slug: "hendra-wijaya-sakral04",
    message:
      "Turut berbahagia atas pernikahan kedua mempelai. InsyaAllah kami sekeluarga akan hadir memberikan doa restu langsung.",
  },
  {
    slug: "nadia-putri-sakral05",
    message:
      "MasyaAllah, indahnya hari bahagia ini. Semoga cinta dan kasih sayang kalian terus bertumbuh hingga ke surga-Nya.",
  },
];

async function main() {
  const existingSettings = await prisma.weddingSettings.findUnique({
    where: { singletonKey: true },
  });

  if (!existingSettings) {
    await prisma.weddingSettings.create({
      data: {
        singletonKey: true,
        ...DEFAULT_SETTINGS_DATA,
      },
    });
    console.log("wedding_settings dummy dibuat.");
  } else if (
    !existingSettings.groomName ||
    existingSettings.groomName === "Nama Mempelai Pria"
  ) {
    await prisma.weddingSettings.update({
      where: { id: existingSettings.id },
      data: DEFAULT_SETTINGS_DATA,
    });
    console.log("wedding_settings placeholder diperbarui ke data dummy sakral.");
  } else {
    console.log("wedding_settings sudah dikustomisasi, dilewati.");
  }

  const galleryCount = await prisma.gallery.count();
  if (galleryCount === 0) {
    await prisma.gallery.createMany({ data: DUMMY_GALLERY });
    console.log(`${DUMMY_GALLERY.length} foto galeri dummy ditambahkan.`);
  } else {
    console.log(`gallery sudah berisi ${galleryCount} item, dilewati.`);
  }

  for (const guest of DUMMY_GUESTS) {
    await prisma.guest.upsert({
      where: { slug: guest.slug },
      update: {},
      create: guest,
    });
  }
  console.log(`${DUMMY_GUESTS.length} tamu dummy beserta nomor WA dipastikan tersedia.`);

  const wishCount = await prisma.wish.count();
  if (wishCount === 0) {
    for (const item of DUMMY_WISHES) {
      const guest = await prisma.guest.findUnique({
        where: { slug: item.slug },
        select: { id: true },
      });
      if (guest) {
        await prisma.wish.create({
          data: {
            guestId: guest.id,
            message: item.message,
            isVisible: true,
          },
        });
      }
    }
    console.log(`${DUMMY_WISHES.length} ucapan dummy ditambahkan.`);
  } else {
    console.log(`wishes sudah berisi ${wishCount} item, dilewati.`);
  }

  console.log("Contoh link undangan personal: /undangan/lanjib-sakral01");
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
