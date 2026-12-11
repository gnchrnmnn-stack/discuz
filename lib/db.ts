import { attachDatabasePool } from "@vercel/functions";
import { Pool, type QueryResultRow } from "pg";
import { io } from "next/cache";

export type Topic = {
  id: string;
  title: string;
  description: string;
  imageId: string | null; // points to a row in "images"
  authorId: string;
  authorName: string;
  createdAt: Date;
};

export type Comment = {
  id: string;
  body: string;
  imageId: string | null;
  authorId: string;
  authorName: string;
  createdAt: Date;
};

export type NewImage = { data: Buffer; contentType: string };

type Author = { authorId: string; authorName: string };

// Keep one pool of connections and reuse it, instead of connecting on every request.
const globalForDb = globalThis as unknown as { pool?: Pool };

function getPool() {
  if (!globalForDb.pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is missing from .env");

    globalForDb.pool = new Pool({ connectionString });
    attachDatabasePool(globalForDb.pool); // closes idle connections on Vercel
  }
  return globalForDb.pool;
}

// Values always go in `values` ($1, $2, …), never inside the SQL text. That prevents SQL injection.
async function query<Row extends QueryResultRow>(sql: string, values: unknown[] = []) {
  // Tell Next.js a database call follows, so the page always shows fresh data.
  await io();
  const result = await getPool().query<Row>(sql, values);
  return result.rows;
}

// Ids come from the URL, so they can be anything. Postgres throws an error on a badly formed one.
function isId(id: string) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
}

const TOPIC_COLUMNS = `id, title, description, image_id as "imageId", author_id as "authorId", author_name as "authorName", created_at as "createdAt"`;
const COMMENT_COLUMNS = `id, body, image_id as "imageId", author_id as "authorId", author_name as "authorName", created_at as "createdAt"`;

// ---- Topics ----

export async function getTopics() {
  return query<Topic>(`select ${TOPIC_COLUMNS} from topics order by created_at desc limit 100`);
}

export async function getTopic(id: string) {
  if (!isId(id)) return null;
  const rows = await query<Topic>(`select ${TOPIC_COLUMNS} from topics where id = $1`, [id]);
  return rows[0] ?? null;
}

export async function createTopic(
  topic: { title: string; description: string; imageId: string | null } & Author,
) {
  const rows = await query<{ id: string }>(
    `insert into topics (title, description, image_id, author_id, author_name)
     values ($1, $2, $3, $4, $5) returning id`,
    [topic.title, topic.description, topic.imageId, topic.authorId, topic.authorName],
  );
  return rows[0].id;
}

export async function updateTopic(
  id: string,
  topic: { title: string; description: string; imageId: string | null; authorId: string },
) {
  // The author_id check makes sure nobody can change someone else's question.
  await query(
    `update topics set title = $3, description = $4, image_id = $5
     where id = $1 and author_id = $2`,
    [id, topic.authorId, topic.title, topic.description, topic.imageId],
  );
}

// ---- Comments ----

export async function getComments(topicId: string) {
  return query<Comment>(
    `select ${COMMENT_COLUMNS} from comments where topic_id = $1 order by created_at`, // oldest first
    [topicId],
  );
}

export async function getComment(id: string) {
  if (!isId(id)) return null;
  const rows = await query<Comment>(`select ${COMMENT_COLUMNS} from comments where id = $1`, [id]);
  return rows[0] ?? null;
}

export async function createComment(
  comment: { topicId: string; body: string; imageId: string | null } & Author,
) {
  const rows = await query<{ id: string }>(
    `insert into comments (topic_id, body, image_id, author_id, author_name)
     values ($1, $2, $3, $4, $5) returning id`,
    [comment.topicId, comment.body, comment.imageId, comment.authorId, comment.authorName],
  );
  return rows[0].id;
}

export async function updateComment(
  id: string,
  comment: { body: string; imageId: string | null; authorId: string },
) {
  await query(`update comments set body = $3, image_id = $4 where id = $1 and author_id = $2`, [
    id,
    comment.authorId,
    comment.body,
    comment.imageId,
  ]);
}

// ---- Images ----

export async function getImage(id: string) {
  if (!isId(id)) return null;
  const rows = await query<NewImage>(
    `select data, content_type as "contentType" from images where id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function createImage(image: NewImage, authorId: string) {
  const rows = await query<{ id: string }>(
    `insert into images (data, content_type, author_id) values ($1, $2, $3) returning id`,
    [image.data, image.contentType, authorId],
  );
  return rows[0].id;
}

export async function deleteImage(id: string) {
  await query(`delete from images where id = $1`, [id]);
}
