import { requireAdminApi } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import { MAX_MEDIA_BYTES, validateImageBuffer } from "@/lib/validation/media";
import { listGallery, uploadGalleryPhoto } from "@/services/gallery.service";

export async function GET() {
  try {
    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const items = await listGallery();
    return jsonOk({ items });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const formData = await request.formData();
    const file = formData.get("file");
    const captionRaw = formData.get("caption");
    const caption = typeof captionRaw === "string" ? captionRaw : null;

    if (!(file instanceof File)) {
      return jsonError(400, "VALIDATION_ERROR", "Foto wajib dipilih.");
    }

    if (file.size === 0 || file.size > MAX_MEDIA_BYTES) {
      return jsonError(
        400,
        "FILE_TOO_LARGE",
        "Ukuran foto harus antara 1 byte hingga 4 MB."
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = validateImageBuffer(buffer);
    if (!detected) {
      return jsonError(
        400,
        "INVALID_FILE_TYPE",
        "Isi berkas harus berupa gambar JPEG, PNG, atau WebP yang valid."
      );
    }

    const item = await uploadGalleryPhoto(
      buffer,
      detected.mimeType,
      detected.extension,
      caption
    );
    return jsonOk({ item }, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
