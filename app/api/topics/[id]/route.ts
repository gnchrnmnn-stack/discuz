import { auth } from "@clerk/nextjs/server";
import { createImage, deleteImage, getComments, getTopic, updateTopic } from "@/lib/db";
import { textField, topicError } from "@/lib/form";
import { readImage } from "@/lib/images";

// GET /api/topics/<id>  ->  one question and its comments as JSON
export async function GET(_request: Request, { params }: RouteContext<"/api/topics/[id]">) {
  const { id } = await params;
  const topic = await getTopic(id);
  if (!topic) {
    return Response.json({ error: "This question does not exist." }, { status: 404 });
  }
  const comments = await getComments(topic.id);

  // Only what the site already shows: authors' Clerk user ids stay on the server.
  return Response.json({
    topic: {
      id: topic.id,
      title: topic.title,
      description: topic.description,
      imageUrl: topic.imageId ? `/api/images/${topic.imageId}` : null,
      authorName: topic.authorName,
      createdAt: topic.createdAt,
    },
    comments: comments.map((comment) => ({
      id: comment.id,
      body: comment.body,
      imageUrl: comment.imageId ? `/api/images/${comment.imageId}` : null,
      authorName: comment.authorName,
      createdAt: comment.createdAt,
    })),
  });
}

// PATCH /api/topics/<id>  (form: title, description, image, removeImage)  ->  edits your own topic
export async function PATCH(request: Request, { params }: RouteContext<"/api/topics/[id]">) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await params;
  const topic = await getTopic(id);
  if (!topic) {
    return Response.json({ error: "This question no longer exists." }, { status: 404 });
  }
  if (topic.authorId !== userId) {
    return Response.json({ error: "You can only edit your own questions." }, { status: 403 });
  }

  const form = await request.formData().catch(() => new FormData());
  const title = textField(form, "title");
  const description = textField(form, "description");

  const error = topicError(title, description);
  if (error) return Response.json({ error }, { status: 400 });

  const upload = await readImage(form);
  if (!upload.ok) {
    return Response.json({ error: upload.error }, { status: 400 });
  }

  // A new image replaces the old one. Without a new one, keep the old one unless it was removed.
  let imageId = form.has("removeImage") ? null : topic.imageId;
  if (upload.image) imageId = await createImage(upload.image, userId);

  await updateTopic(topic.id, { title, description, imageId, authorId: userId });
  if (topic.imageId && topic.imageId !== imageId) await deleteImage(topic.imageId);

  console.log(`[api] ${topic.authorName} edited question "${title}" (${topic.id})`);
  return Response.json({ id: topic.id });
}
