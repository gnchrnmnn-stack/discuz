const MAX_SIDE = 1600; // pixels

// Runs in the browser before uploading. Phone photos are often 5 MB or more, so scale them down.
// Redrawing a JPG also removes hidden data such as the GPS location where it was taken.
export async function shrinkImage(file: File) {
  if (file.type === "image/gif") return file; // redrawing would stop the animation

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const alreadySmall = scale === 1 && file.size <= 1024 * 1024;
  if (alreadySmall && file.type !== "image/jpeg") return file;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) return file;

  context.fillStyle = "#fff"; // JPG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  return blob ? new File([blob], "image.jpg", { type: "image/jpeg" }) : file;
}
