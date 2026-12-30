import "server-only";
import { createServiceRoleClient } from "@/lib/supabase/server";

export const MEDIA_BUCKET = "wedding-media";

export function extractStoragePathFromPublicUrl(
  publicUrl: string | null | undefined
): string | null {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const path = publicUrl.slice(idx + marker.length).split("?")[0];
  return path ? decodeURIComponent(path) : null;
}

export async function removeStorageObjectByUrl(
  publicUrl: string | null | undefined
): Promise<void> {
  const storagePath = extractStoragePathFromPublicUrl(publicUrl);
  if (!storagePath) return;

  try {
    const supabase = createServiceRoleClient();
    await supabase.storage.from(MEDIA_BUCKET).remove([storagePath]);
  } catch (err) {
    console.error(
      "[Storage Cleanup Error]",
      err instanceof Error ? err.message : "Unknown error"
    );
  }
}
