import { auth } from "@clerk/nextjs/server";
import { getAuthorName } from "@/lib/author";
import { createComment, createImage, getTopic } from "@/lib/db";
import { commentError, textField } from "@/lib/form";
import { readImage } from "@/lib/images";

// POST /api/comments  (form: topicId, body, image)  ->  adds a comment to a topic
export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Please log in first." }, { status: 401 });
  }

  const form = await request.formData().catch(() => new FormData());
  const topicId = textField(form, "topicId");
  const body = textField(form, "body");

  const upload = await readImage(form);
  if (!upload.ok) {
    return Response.json({ error: upload.error }, { status: 400 });
  }
  const error = commentError(body, Boolean(upload.image));
  if (error) return Response.json({ error }, { status: 400 });

  const topic = await getTopic(topicId);
  if (!topic) {
    return Response.json({ error: "This question no longer exists." }, { status: 404 });
  }

  const authorName = await getAuthorName();
  const imageId = upload.image ? await createImage(upload.image, userId) : null;
  const id = await createComment({ topicId: topic.id, body, imageId, authorId: userId, authorName });

  console.log(`[api] New comment by ${authorName} on "${topic.title}" (${id})`);
  return Response.json({ id }, { status: 201 });
}
