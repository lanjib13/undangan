import type { Metadata } from "next";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { formatEventDate } from "@/lib/utils/date";
import {
  getPublicCoverSettings,
  getPublicLandingGallery,
} from "@/services/invitation.service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicCoverSettings();
  const title = `Undangan Pernikahan ${settings.groomName} & ${settings.brideName}`;
  const eventDate = formatEventDate(
    settings.akadAt || settings.receptionAt,
    settings.timezone
  );
  const description = eventDate
    ? `Undangan pernikahan ${settings.groomName} & ${settings.brideName} — ${eventDate}.`
    : `Undangan pernikahan ${settings.groomName} & ${settings.brideName}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      ...(settings.coverImage ? { images: [settings.coverImage] } : {}),
    },
  };
}

// SRS-INV-08: Public root displays cover & invitation details without guest name or wishes
export default async function PublicLandingPage() {
  const [settings, gallery] = await Promise.all([
    getPublicCoverSettings(),
    getPublicLandingGallery(),
  ]);

  return (
    <InvitationExperience
      mode="public"
      settings={settings}
      gallery={gallery}
    />
  );
}
