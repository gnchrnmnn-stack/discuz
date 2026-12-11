import { auth } from "@clerk/nextjs/server";
import { getAuthorName } from "@/lib/author";
import { createImage, createTopic } from "@/lib/db";
import { textField } from "@/lib/form";
import { readImage } from "@/lib/images";

// POST /api/topics  (form: title, description, image)  ->  creates a new topic
export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Please log in first." }, { status: 401 });
  }

  const form = await request.formData().catch(() => new FormData());
  const title = textField(form, "title");
  const description = textField(form, "description");

  if (title.length < 3 || title.length > 150) {
    return Response.json({ error: "Title must be 3–150 characters." }, { status: 400 });
  }
  if (description.length > 5000) {
    return Response.json({ error: "Description is too long." }, { status: 400 });
  }

  const upload = await readImage(form);
  if (!upload.ok) {
    return Response.json({ error: upload.error }, { status: 400 });
  }

  const authorName = await getAuthorName();
  const imageId = upload.image ? await createImage(upload.image, userId) : null;
  const id = await createTopic({ title, description, imageId, authorId: userId, authorName });

  return Response.json({ id }, { status: 201 });
}
