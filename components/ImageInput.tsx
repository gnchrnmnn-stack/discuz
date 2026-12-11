"use client";

import { useState, type ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { IMAGE_SIZE_ERROR, IMAGE_TYPE_ERROR, IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/image-rules";
import { shrinkImage } from "@/lib/shrink-image";

// file is missing when the image was already uploaded earlier (editing a post).
export type PickedImage = { file?: File; previewUrl: string };

type Props = {
  image: PickedImage | null;
  onChange: (image: PickedImage | null) => void;
  disabled?: boolean;
};

// The image a post already has, ready to show in the form.
export function uploadedImage(id?: string | null): PickedImage | null {
  return id ? { previewUrl: `/api/images/${id}` } : null;
}

// "Add image" button with a preview of the picked image.
export function ImageInput({ image, onChange, disabled }: Props) {
  const [error, setError] = useState("");

  async function handlePick(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = ""; // so the same image can be picked again after removing it
    if (!picked) return;

    if (!IMAGE_TYPES.includes(picked.type)) {
      setError(IMAGE_TYPE_ERROR);
      return;
    }
    const file = await shrinkImage(picked);
    if (file.size > MAX_IMAGE_BYTES) {
      setError(IMAGE_SIZE_ERROR);
      return;
    }

    setError("");
    onChange({ file, previewUrl: URL.createObjectURL(file) });
  }

  return (
    <div className="space-y-2">
      {image ? (
        <div className="relative w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.previewUrl}
            alt="Image to upload"
            className="max-h-48 rounded-lg border border-zinc-200 dark:border-zinc-700"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            disabled={disabled}
            aria-label="Remove image"
            className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-600 focus-within:border-indigo-500 hover:border-indigo-500 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-indigo-300">
          <ImagePlus className="size-4" />
          Add image
          <input
            type="file"
            accept={IMAGE_TYPES.join(",")}
            onChange={handlePick}
            disabled={disabled}
            className="sr-only"
          />
        </label>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
