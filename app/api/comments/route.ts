import { auth } from "@clerk/nextjs/server";
import { getAuthorName } from "@/lib/author";
import { createComment, createImage, getTopic } from "@/lib/db";
import { textField } from "@/lib/form";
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

  if (body.length > 2000) {
    return Response.json({ error: "Comment is too long." }, { status: 400 });
  }

  const upload = await readImage(form);
  if (!upload.ok) {
    return Response.json({ error: upload.error }, { status: 400 });
  }
  if (!body && !upload.image) {
    return Response.json({ error: "Write something or add an image." }, { status: 400 });
  }

  const topic = await getTopic(topicId);
  if (!topic) {
    return Response.json({ error: "This question no longer exists." }, { status: 404 });
  }

  const authorName = await getAuthorName();
  const imageId = upload.image ? await createImage(upload.image, userId) : null;
  const id = await createComment({ topicId: topic.id, body, imageId, authorId: userId, authorName });

  return Response.json({ id }, { status: 201 });
}
