import { attachDatabasePool } from "@vercel/functions";
import { Binary, MongoClient, ObjectId, type WithId } from "mongodb";
import { io } from "next/cache";

// ---- What the rest of the app works with ----

export type Topic = {
  id: string;
  title: string;
  description: string;
  imageId: string | null; // points to a document in "images"
  authorId: string;
  authorName: string;
  createdAt: Date;
};

export type Comment = {
  id: string;
  topicId: string;
  body: string;
  imageId: string | null;
  authorId: string;
  authorName: string;
  createdAt: Date;
};

export type NewImage = { data: Buffer; contentType: string };

type Author = { authorId: string; authorName: string };

// ---- How it is stored in MongoDB (database "discuz"). MongoDB adds the _id itself. ----

type TopicDoc = {
  title: string;
  description: string;
  imageId: ObjectId | null;
  authorId: string;
  authorName: string;
  createdAt: Date;
};

type CommentDoc = {
  topicId: ObjectId; // the topic this comment belongs to
  body: string;
  imageId: ObjectId | null;
  authorId: string;
  authorName: string;
  createdAt: Date;
};

type ImageDoc = {
  data: Binary; // the picture itself
  contentType: string;
  authorId: string;
  createdAt: Date;
};

// Keep one client and reuse it, instead of connecting on every request.
const globalForDb = globalThis as unknown as { mongo?: MongoClient };

async function getDb() {
  // Tell Next.js a database call follows, so the page always shows fresh data.
  await io();

  if (!globalForDb.mongo) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is missing from .env");

    globalForDb.mongo = new MongoClient(uri, { maxIdleTimeMS: 5000, minPoolSize: 0 });
    attachDatabasePool(globalForDb.mongo); // closes idle connections on Vercel
  }
  return globalForDb.mongo.db("discuz");
}

const topics = async () => (await getDb()).collection<TopicDoc>("topics");
const comments = async () => (await getDb()).collection<CommentDoc>("comments");
const images = async () => (await getDb()).collection<ImageDoc>("images");

// Ids come from the URL, so they can be anything. new ObjectId() throws on a badly formed one.
function isId(id: string) {
  return /^[0-9a-f]{24}$/i.test(id);
}

function toObjectId(id: string | null) {
  return id ? new ObjectId(id) : null;
}

function toTopic({ _id, imageId, ...topic }: WithId<TopicDoc>): Topic {
  return { ...topic, id: _id.toHexString(), imageId: imageId?.toHexString() ?? null };
}

function toComment({ _id, topicId, imageId, ...comment }: WithId<CommentDoc>): Comment {
  return {
    ...comment,
    id: _id.toHexString(),
    topicId: topicId.toHexString(),
    imageId: imageId?.toHexString() ?? null,
  };
}

// ---- Topics ----

export async function getTopics() {
  const docs = await (await topics()).find().sort({ createdAt: -1 }).limit(100).toArray();
  return docs.map(toTopic);
}

export async function getTopic(id: string) {
  if (!isId(id)) return null;
  const doc = await (await topics()).findOne({ _id: new ObjectId(id) });
  return doc ? toTopic(doc) : null;
}

export async function createTopic(
  topic: { title: string; description: string; imageId: string | null } & Author,
) {
  const { insertedId } = await (await topics()).insertOne({
    ...topic,
    imageId: toObjectId(topic.imageId),
    createdAt: new Date(),
  });
  return insertedId.toHexString();
}

export async function updateTopic(
  id: string,
  topic: { title: string; description: string; imageId: string | null; authorId: string },
) {
  // Matching authorId too makes sure nobody can change someone else's question.
  await (await topics()).updateOne(
    { _id: new ObjectId(id), authorId: topic.authorId },
    { $set: { title: topic.title, description: topic.description, imageId: toObjectId(topic.imageId) } },
  );
}

// ---- Comments ----

export async function getComments(topicId: string) {
  if (!isId(topicId)) return [];
  const docs = await (await comments())
    .find({ topicId: new ObjectId(topicId) })
    .sort({ createdAt: 1 }) // oldest first
    .toArray();
  return docs.map(toComment);
}

export async function getComment(id: string) {
  if (!isId(id)) return null;
  const doc = await (await comments()).findOne({ _id: new ObjectId(id) });
  return doc ? toComment(doc) : null;
}

export async function createComment(
  comment: { topicId: string; body: string; imageId: string | null } & Author,
) {
  const { insertedId } = await (await comments()).insertOne({
    ...comment,
    topicId: new ObjectId(comment.topicId),
    imageId: toObjectId(comment.imageId),
    createdAt: new Date(),
  });
  return insertedId.toHexString();
}

export async function updateComment(
  id: string,
  comment: { body: string; imageId: string | null; authorId: string },
) {
  await (await comments()).updateOne(
    { _id: new ObjectId(id), authorId: comment.authorId },
    { $set: { body: comment.body, imageId: toObjectId(comment.imageId) } },
  );
}

// ---- Images ----

export async function getImage(id: string): Promise<NewImage | null> {
  if (!isId(id)) return null;
  const doc = await (await images()).findOne({ _id: new ObjectId(id) });
  return doc ? { data: Buffer.from(doc.data.buffer), contentType: doc.contentType } : null;
}

export async function createImage(image: NewImage, authorId: string) {
  const { insertedId } = await (await images()).insertOne({
    data: new Binary(image.data),
    contentType: image.contentType,
    authorId,
    createdAt: new Date(),
  });
  return insertedId.toHexString();
}

export async function deleteImage(id: string) {
  await (await images()).deleteOne({ _id: new ObjectId(id) });
}
