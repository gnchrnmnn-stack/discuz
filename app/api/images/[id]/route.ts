import { getImage } from "@/lib/db";

// GET /api/images/<id>  ->  the uploaded picture
export async function GET(_request: Request, { params }: RouteContext<"/api/images/[id]">) {
  const { id } = await params;
  const image = await getImage(id);
  if (!image) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.contentType,
      "X-Content-Type-Options": "nosniff",
      // An image never changes after upload, so browsers can keep it.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
