import { auth } from "@clerk/nextjs/server";
import { getAuthorName } from "@/lib/author";
import { createImage, createTopic, getTopics } from "@/lib/db";
import { textField, topicError } from "@/lib/form";
import { readImage } from "@/lib/images";

// GET /api/topics  ->  every question as JSON, newest first. Open it in the browser to see it.
export async function GET() {
  const topics = await getTopics();

  // Only what the site already shows: the author's Clerk user id stays on the server.
  return Response.json({
    count: topics.length,
    topics: topics.map((topic) => ({
      id: topic.id,
      title: topic.title,
      description: topic.description,
      imageUrl: topic.imageId ? `/api/images/${topic.imageId}` : null,
      authorName: topic.authorName,
      createdAt: topic.createdAt,
    })),
  });
}

// POST /api/topics  (form: title, description, image)  ->  creates a new topic
export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Please log in first." }, { status: 401 });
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

  const authorName = await getAuthorName();
  const imageId = upload.image ? await createImage(upload.image, userId) : null;
  const id = await createTopic({ title, description, imageId, authorId: userId, authorName });

  // Shows up in the terminal running `npm run dev` (on Vercel: the project's Logs tab).
  console.log(`[api] New question by ${authorName}: "${title}" (${id})`);
  return Response.json({ id }, { status: 201 });
}
