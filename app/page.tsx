import Link from "next/link";
import { Suspense } from "react";
import { Show, SignInButton } from "@clerk/nextjs";
import { LinkedText } from "@/components/LinkedText";
import { TopicForm } from "@/components/TopicForm";
import { Videos } from "@/components/Videos";
import { getTopics } from "@/lib/db";
import Hero from "@/components/hero";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <Hero />

      <h1 className="text-3xl font-semibold tracking-tight">All questions</h1>

      <Suspense fallback={null}>
        <Show
          when="signed-in"
          fallback={
            <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white/70 p-5 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">Log in to ask a question.</p>
              <SignInButton mode="modal">
                <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Log in</button>
              </SignInButton>
            </div>
          }
        >
          <TopicForm />
        </Show>
      </Suspense>

      <Suspense fallback={<p className="text-sm text-zinc-500">Loading questions…</p>}>
        <TopicList />
      </Suspense>
    </div>
  );
}

async function TopicList() {
  const list = await getTopics();

  if (list.length === 0) {
    return <p className="text-sm text-zinc-500">No questions yet. Be the first to ask!</p>;
  }

  return (
    <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white/70 backdrop-blur dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/70">
      {list.map((topic) => (
        <li
          key={topic.id}
          className="relative space-y-1 p-5 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-indigo-50/60 dark:hover:bg-zinc-800/60"
        >
          <h2 className="wrap-break-word font-medium text-indigo-700 dark:text-indigo-300">
            {/* after:inset-0 stretches this link over the whole row */}
            <Link href={`/topics/${topic.id}`} className="after:absolute after:inset-0">
              {topic.title}
            </Link>
          </h2>
          {topic.description && (
            <p className="line-clamp-2 whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-400">
              <LinkedText text={topic.description} />
            </p>
          )}
          <Videos text={`${topic.title}\n${topic.description}`} max={1} />
          <p className="text-xs text-zinc-500">
            asked by {topic.authorName} · {topic.createdAt.toLocaleString("en")}
          </p>
        </li>
      ))}
    </ul>
  );
}
