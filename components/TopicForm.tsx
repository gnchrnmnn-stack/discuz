"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { ImageInput, uploadedImage, type PickedImage } from "@/components/ImageInput";
import { cn } from "@/lib/utils";

export type EditedTopic = { id: string; title: string; description: string; imageId: string | null };

// Asks a new question, or edits one when `topic` is given. onDone closes the edit form.
export function TopicForm({ topic, onDone }: { topic?: EditedTopic; onDone?: () => void }) {
  const router = useRouter();
  const [title, setTitle] = useState(topic?.title ?? "");
  const [description, setDescription] = useState(topic?.description ?? "");
  const [image, setImage] = useState<PickedImage | null>(uploadedImage(topic?.imageId));
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const saving = sending || refreshing;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError("");

    const form = new FormData();
    form.append("title", title);
    form.append("description", description);
    if (image?.file) form.append("image", image.file);
    if (topic?.imageId && !image) form.append("removeImage", "yes");

    const response = await fetch(topic ? `/api/topics/${topic.id}` : "/api/topics", {
      method: topic ? "PATCH" : "POST",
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
        setTitle("");
        setDescription("");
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
        !topic &&
          "rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900",
      )}
    >
      <h2 className="font-semibold">{topic ? "Edit question" : "Ask a new question"}</h2>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Title"
        placeholder="Title, e.g. How do I connect MongoDB to Next.js?"
        required
        minLength={3}
        maxLength={150}
        className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        aria-label="Description"
        placeholder="Explain your question in more detail (optional)"
        rows={4}
        maxLength={5000}
        className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700"
      />
      <ImageInput image={image} onChange={setImage} disabled={saving} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {topic ? (saving ? "Saving…" : "Save") : saving ? "Posting…" : "Post question"}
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
