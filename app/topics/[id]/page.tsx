import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Show, SignInButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { CommentForm } from "@/components/CommentForm";
import { Editable } from "@/components/Editable";
import { LinkedText } from "@/components/LinkedText";
import { UploadedImage } from "@/components/UploadedImage";
import { Videos } from "@/components/Videos";
import { getComments, getTopic } from "@/lib/db";

// /topics/<id>  ->  shows one question in full, with its comments
export default function TopicPage({ params }: PageProps<"/topics/[id]">) {
  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-block text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-300"
      >
        ← All questions
      </Link>

      {/* The id comes from the URL, so the topic loads per request inside Suspense */}
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading question…</p>}>
        {params.then(({ id }) => (
          <TopicDetail id={id} />
        ))}
      </Suspense>
    </div>
  );
}

async function TopicDetail({ id }: { id: string }) {
  const [topic, { userId }] = await Promise.all([getTopic(id), auth()]);
  if (!topic) notFound();

  const { title, description, imageId } = topic;
  const post = (
    <>
      <h1 className="wrap-break-word text-2xl font-semibold tracking-tight text-indigo-700 dark:text-indigo-300">
        <LinkedText text={title} />
      </h1>
      <p className="text-xs text-zinc-500">
        asked by {topic.authorName} · {topic.createdAt.toLocaleString("en")}
      </p>
      {description && (
        <p className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
          <LinkedText text={description} />
        </p>
      )}
      <Videos text={`${title}\n${description}`} />
      {imageId && <UploadedImage id={imageId} alt={title} />}
      {!description && !imageId && (
        <p className="text-sm italic text-zinc-500">No description.</p>
      )}
    </>
  );

  return (
    <>
      <article className="space-y-4 rounded-xl border border-zinc-200 bg-white/70 p-6 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70">
        {topic.authorId === userId ? (
          <Editable topic={{ id: topic.id, title, description, imageId }}>{post}</Editable>
        ) : (
          post
        )}
      </article>

      <Suspense fallback={<p className="text-sm text-zinc-500">Loading comments…</p>}>
        <CommentList topicId={topic.id} />
      </Suspense>

      <Suspense fallback={null}>
        <Show
          when="signed-in"
          fallback={
            <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white/70 p-5 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">Log in to write a comment.</p>
              <SignInButton mode="modal">
                <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Log in</button>
              </SignInButton>
            </div>
          }
        >
          <CommentForm topicId={topic.id} />
        </Show>
      </Suspense>
    </>
  );
}

async function CommentList({ topicId }: { topicId: string }) {
  const [list, { userId }] = await Promise.all([getComments(topicId), auth()]);

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Comments ({list.length})</h2>
      {list.length === 0 ? (
        <p className="text-sm text-zinc-500">No comments yet. Be the first to reply!</p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white/70 backdrop-blur dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/70">
          {list.map((comment) => {
            const { id, body, imageId, authorName } = comment;
            const post = (
              <>
                <p className="text-xs text-zinc-500">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">{authorName}</span> ·{" "}
                  {comment.createdAt.toLocaleString("en")}
                </p>
                {body && (
                  <p className="whitespace-pre-wrap wrap-break-word text-sm text-zinc-700 dark:text-zinc-300">
                    <LinkedText text={body} />
                  </p>
                )}
                <Videos text={body} />
                {imageId && <UploadedImage id={imageId} alt={`Image from ${authorName}`} />}
              </>
            );

            return (
              <li key={id} className="space-y-2 p-5">
                {comment.authorId === userId ? (
                  <Editable comment={{ id, body, imageId }}>{post}</Editable>
                ) : (
                  post
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
