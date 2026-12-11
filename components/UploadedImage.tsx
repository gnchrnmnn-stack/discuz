// An image someone attached to a question or comment. Click to see it full size.
export function UploadedImage({ id, alt }: { id: string; alt: string }) {
  const src = `/api/images/${id}`;
  return (
    <a href={src} target="_blank" rel="noreferrer" className="block w-fit">
      {/* Already made smaller in the browser before upload, so next/image isn't needed. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="max-h-96 rounded-lg border border-zinc-200 dark:border-zinc-800"
      />
    </a>
  );
}
