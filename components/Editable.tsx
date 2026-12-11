"use client";

import { Pencil } from "lucide-react";
import { useState, type ReactNode } from "react";
import { CommentForm, type EditedComment } from "@/components/CommentForm";
import { TopicForm, type EditedTopic } from "@/components/TopicForm";

// Pass the question or the comment that can be edited, and how it normally looks as children.
type Props = { topic?: EditedTopic; comment?: EditedComment; children: ReactNode };

// Adds an "Edit" button below someone's own post. Clicking it swaps the post for a form.
export function Editable({ topic, comment, children }: Props) {
  const [editing, setEditing] = useState(false);
  const close = () => setEditing(false);

  if (editing && topic) return <TopicForm topic={topic} onDone={close} />;
  if (editing && comment) return <CommentForm comment={comment} onDone={close} />;

  return (
    <>
      {children}
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-2.5 py-1 text-xs text-zinc-600 hover:border-indigo-500 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-indigo-300"
      >
        <Pencil aria-hidden className="size-3" />
        Edit
      </button>
    </>
  );
}
