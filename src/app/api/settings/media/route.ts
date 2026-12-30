import { requireAdminApi } from "@/lib/auth/admin";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import {
  handleRouteError,
  jsonError,
  jsonOk,
} from "@/lib/utils/api-response";
import {
  MAX_MEDIA_BYTES,
  validateImageBuffer,
  validateMp3Buffer,
} from "@/lib/validation/media";
import { mediaSettingFieldSchema } from "@/lib/validation/schemas";
import {
  deleteSettingMedia,
  uploadSettingMedia,
} from "@/services/settings.service";

export async function POST(request: Request) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const formData = await request.formData();
    const rawField = formData.get("field");
    const parsedField = mediaSettingFieldSchema.safeParse(rawField);
    if (!parsedField.success) {
      return jsonError(400, "VALIDATION_ERROR", "Jenis media tidak valid.");
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return jsonError(400, "VALIDATION_ERROR", "Berkas wajib dipilih.");
    }

    if (file.size === 0 || file.size > MAX_MEDIA_BYTES) {
      return jsonError(
        400,
        "FILE_TOO_LARGE",
        "Ukuran berkas harus antara 1 byte hingga 4 MB."
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const field = parsedField.data;
    const detected =
      field === "music_url"
        ? validateMp3Buffer(buffer)
        : validateImageBuffer(buffer);

    if (!detected) {
      const msg =
        field === "music_url"
          ? "Isi berkas bukan MP3 yang valid."
          : "Isi berkas harus berupa gambar JPEG, PNG, atau WebP yang valid.";
      return jsonError(400, "INVALID_FILE_TYPE", msg);
    }

    const settings = await uploadSettingMedia(
      field,
      buffer,
      detected.mimeType,
      detected.extension
    );
    return jsonOk({ settings });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const csrfError = verifyCsrfOrigin(request);
    if (csrfError) return csrfError;

    const auth = await requireAdminApi();
    if (auth.error) return auth.error;

    const url = new URL(request.url);
    const rawField = url.searchParams.get("field");
    const parsedField = mediaSettingFieldSchema.safeParse(rawField);
    if (!parsedField.success) {
      return jsonError(400, "VALIDATION_ERROR", "Jenis media tidak valid.");
    }

    const settings = await deleteSettingMedia(parsedField.data);
    return jsonOk({ settings });
  } catch (err) {
    return handleRouteError(err);
  }
}
