"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import type { Video } from "@/lib/links";

// Shows the video's picture first. The heavy YouTube player only loads once someone clicks play.
export function YouTubeVideo({ id, start }: Video) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative z-10 my-3 aspect-video w-full max-w-xl overflow-hidden rounded-lg bg-black">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&start=${start}`}
          title="YouTube video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          // YouTube refuses to play (error 153) when it can't see which site the player is on.
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label="Play YouTube video"
          className="group size-full cursor-pointer"
        >
          {/* A small picture straight from YouTube, so next/image isn't needed. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
          <span className="absolute inset-0 m-auto flex h-12 w-17 items-center justify-center rounded-xl bg-red-600 transition-colors group-hover:bg-red-500">
            <Play aria-hidden className="size-6 fill-white text-white" />
          </span>
        </button>
      )}
    </div>
  );
}
