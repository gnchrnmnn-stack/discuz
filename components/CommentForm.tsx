"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ImageInput, type PickedImage } from "@/components/ImageInput";

export function CommentForm({ topicId }: { topicId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [image, setImage] = useState<PickedImage | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const form = new FormData();
    form.append("topicId", topicId);
    form.append("body", body);
    if (image) form.append("image", image.file);

    const response = await fetch("/api/comments", { method: "POST", body: form }).catch(() => null);
    const data = await response?.json().catch(() => null);
    setSaving(false);

    if (!response?.ok) {
      setError(data?.error ?? "Something went wrong.");
      return;
    }

    // Clear the form and reload the page data so the new comment shows up.
    setBody("");
    setImage(null);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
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
      <button
        type="submit"
        disabled={saving || (!body.trim() && !image)}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
      >
        {saving ? "Posting…" : "Post comment"}
      </button>
    </form>
  );
}
