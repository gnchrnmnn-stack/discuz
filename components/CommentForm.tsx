"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { ImageInput, uploadedImage, type PickedImage } from "@/components/ImageInput";
import { cn } from "@/lib/utils";

export type EditedComment = { id: string; body: string; imageId: string | null };

type Props =
  | { topicId: string; comment?: undefined; onDone?: undefined } // a new comment on this topic
  | { topicId?: undefined; comment: EditedComment; onDone: () => void }; // edits a comment

export function CommentForm({ topicId, comment, onDone }: Props) {
  const router = useRouter();
  const [body, setBody] = useState(comment?.body ?? "");
  const [image, setImage] = useState<PickedImage | null>(uploadedImage(comment?.imageId));
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const saving = sending || refreshing;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError("");

    const form = new FormData();
    if (topicId) form.append("topicId", topicId);
    form.append("body", body);
    if (image?.file) form.append("image", image.file);
    if (comment?.imageId && !image) form.append("removeImage", "yes");

    const response = await fetch(comment ? `/api/comments/${comment.id}` : "/api/comments", {
      method: comment ? "PATCH" : "POST",
      body: form,
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    setSending(false);

    if (!response?.ok) {
      setError(data?.error ?? "Something went wrong.");
      return;
    }

    // Close or clear the form, and reload the page data so the change shows up.
    startTransition(() => {
      if (onDone) onDone();
      else {
        setBody("");
        setImage(null);
      }
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "space-y-3",
        !comment &&
          "rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900",
      )}
    >
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write a comment…"
        aria-label="Comment"
        rows={3}
        maxLength={2000}
        className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700"
      />
      <ImageInput image={image} onChange={setImage} disabled={saving} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving || (!body.trim() && !image)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {comment ? (saving ? "Saving…" : "Save") : saving ? "Posting…" : "Post comment"}
        </button>
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            disabled={saving}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:border-indigo-500 disabled:opacity-60 dark:border-zinc-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
