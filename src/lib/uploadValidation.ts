export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
/** Longest side of a photo that had to be converted. */
export const MAX_IMAGE_SIDE = 2048;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const HEIC_BRANDS = ["heic", "heix", "heim", "heis", "hevc", "hevx", "mif1", "msf1"];

export type PreparedImage = { file: Blob; mime: string; ext: string };

// Inspect the file's magic bytes (file signature) rather than trusting
// the browser-provided `file.type`. This prevents users from renaming an
// HTML/JS file to .jpg and uploading it as an "image".
const sniffImageMime = async (file: File): Promise<string | null> => {
  const buf = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const hex = Array.from(buf).map((b) => b.toString(16).padStart(2, "0")).join("");
  const text = (from: number, to: number) => String.fromCharCode(...buf.slice(from, to));
  // JPEG: FFD8FF
  if (hex.startsWith("ffd8ff")) return "image/jpeg";
  // PNG: 89504E470D0A1A0A
  if (hex.startsWith("89504e470d0a1a0a")) return "image/png";
  // GIF87a / GIF89a
  if (hex.startsWith("474946383761") || hex.startsWith("474946383961")) return "image/gif";
  // WEBP: "RIFF" .... "WEBP"
  if (hex.startsWith("52494646") && text(8, 12) === "WEBP") return "image/webp";
  // HEIC/HEIF: "....ftyp" + brand
  if (text(4, 8) === "ftyp" && HEIC_BRANDS.includes(text(8, 12))) return "image/heic";
  return null;
};

const decodeImage = async (file: File): Promise<ImageBitmap | HTMLImageElement> => {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Some Safari versions decode HEIC only through <img>.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
};

/** Re-encodes a photo as a JPEG no larger than MAX_IMAGE_SIDE; null if the browser cannot read it. */
const convertToJpeg = async (file: File): Promise<Blob | null> => {
  try {
    const source = await decodeImage(file);
    const width = "naturalWidth" in source ? source.naturalWidth : source.width;
    const height = "naturalHeight" in source ? source.naturalHeight : source.height;
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) return null;
    // JPEG has no transparency: without this, transparent areas turn black.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    if ("close" in source) source.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob && blob.size > 0 && blob.size <= MAX_IMAGE_BYTES ? blob : null;
  } catch {
    return null;
  }
};

/**
 * Checks a picked photo by its real content and makes it uploadable: photos up
 * to 5 MB go as they are, larger ones and iPhone HEIC are converted to JPEG.
 */
export const prepareImage = async (file: File): Promise<PreparedImage | { error: string }> => {
  const mime = await sniffImageMime(file);
  if (!mime) return { error: "Это не фото. Выберите изображение JPEG, PNG, WEBP или GIF." };
  const isHeic = mime === "image/heic";
  if (!isHeic && file.size <= MAX_IMAGE_BYTES) return { file, mime, ext: EXTENSIONS[mime] };
  // Converting would silently drop the animation.
  if (mime === "image/gif") return { error: "GIF больше 5 МБ. Выберите файл поменьше." };
  const jpeg = await convertToJpeg(file);
  if (jpeg) return { file: jpeg, mime: "image/jpeg", ext: "jpg" };
  return {
    error: isHeic
      ? "Этот браузер не открывает фото в формате HEIC. Сделайте скриншот фото и загрузите его."
      : "Не удалось уменьшить фото. Сделайте скриншот фото и загрузите его.",
  };
};
