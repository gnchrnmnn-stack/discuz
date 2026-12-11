// Used by both the browser and the server, so the two always agree.
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

export const IMAGE_TYPE_ERROR = "Only PNG, JPG, GIF and WebP images are allowed.";
export const IMAGE_SIZE_ERROR = "The image must be smaller than 4 MB.";
