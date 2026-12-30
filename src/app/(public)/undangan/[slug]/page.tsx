import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { formatEventDate } from "@/lib/utils/date";
import {
  getPersonalInvitation,
  getPublicCoverSettings,
} from "@/services/invitation.service";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// NFR-05: Open Graph MUST contain couple name, date, image — NEVER guest name!
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicCoverSettings();
  const title = `Undangan Pernikahan ${settings.groomName} & ${settings.brideName}`;
  const eventDate = formatEventDate(
    settings.akadAt || settings.receptionAt,
    settings.timezone
  );
  const description = eventDate
    ? `Dengan penuh kebahagiaan, kami mengundang Anda pada ${eventDate}.`
    : `Dengan penuh kebahagiaan, kami mengundang Anda pada hari bahagia kami.`;

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title,
      description,
      type: "website",
      ...(settings.coverImage ? { images: [settings.coverImage] } : {}),
    },
  };
}

export default async function PersonalInvitationPage({ params }: PageProps) {
  const { slug } = await params;
  const invitation = await getPersonalInvitation(slug);

  // SRS-INV-02: Unknown slug returns HTTP 404 without revealing other guest data
  if (!invitation) {
    notFound();
  }

  return (
    <InvitationExperience
      slug={slug}
      guestName={invitation.guestName}
      remainingWishes={invitation.remainingWishes}
      maxWishes={invitation.maxWishes}
      settings={invitation.settings}
      gallery={invitation.gallery}
    />
  );
}
