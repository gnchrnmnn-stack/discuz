import type { NewImage } from "@/lib/db";
import { IMAGE_SIZE_ERROR, IMAGE_TYPE_ERROR, MAX_IMAGE_BYTES } from "@/lib/image-rules";

type ReadImageResult = { ok: true; image: NewImage | null } | { ok: false; error: string };

// Reads the "image" field of a submitted form. `image` is null when none was attached.
export async function readImage(form: FormData): Promise<ReadImageResult> {
  const file = form.get("image");
  if (!(file instanceof File) || file.size === 0) return { ok: true, image: null };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: IMAGE_SIZE_ERROR };

  const data = Buffer.from(await file.arrayBuffer());
  const contentType = detectImageType(data);
  if (!contentType) return { ok: false, error: IMAGE_TYPE_ERROR };
  return { ok: true, image: { data, contentType } };
}

// A file's name and type can be faked, so look at its first bytes instead.
function detectImageType(bytes: Buffer) {
  const startsWith = (hex: string) => bytes.subarray(0, hex.length / 2).toString("hex") === hex;

  if (startsWith("89504e470d0a1a0a")) return "image/png";
  if (startsWith("ffd8ff")) return "image/jpeg";
  if (startsWith("47494638")) return "image/gif";
  if (startsWith("52494646") && bytes.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}
