import { auth } from "@clerk/nextjs/server";
import { createImage, deleteImage, getComment, updateComment } from "@/lib/db";
import { commentError, textField } from "@/lib/form";
import { readImage } from "@/lib/images";

// PATCH /api/comments/<id>  (form: body, image, removeImage)  ->  edits your own comment
export async function PATCH(request: Request, { params }: RouteContext<"/api/comments/[id]">) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await params;
  const comment = await getComment(id);
  if (!comment) {
    return Response.json({ error: "This comment no longer exists." }, { status: 404 });
  }
  if (comment.authorId !== userId) {
    return Response.json({ error: "You can only edit your own comments." }, { status: 403 });
  }

  const form = await request.formData().catch(() => new FormData());
  const body = textField(form, "body");

  const upload = await readImage(form);
  if (!upload.ok) {
    return Response.json({ error: upload.error }, { status: 400 });
  }

  // A new image replaces the old one. Without a new one, keep the old one unless it was removed.
  let imageId = form.has("removeImage") ? null : comment.imageId;

  const error = commentError(body, Boolean(upload.image || imageId));
  if (error) return Response.json({ error }, { status: 400 });

  if (upload.image) imageId = await createImage(upload.image, userId);

  await updateComment(comment.id, { body, imageId, authorId: userId });
  if (comment.imageId && comment.imageId !== imageId) await deleteImage(comment.imageId);

  console.log(`[api] ${comment.authorName} edited comment ${comment.id}`);
  return Response.json({ id: comment.id });
}
