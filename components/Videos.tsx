import { YouTubeVideo } from "@/components/YouTubeVideo";
import { findVideos } from "@/lib/links";

// A player for each YouTube link in the text. Shows nothing when there are none.
export function Videos({ text, max = 5 }: { text: string; max?: number }) {
  return findVideos(text)
    .slice(0, max)
    .map((video) => <YouTubeVideo key={video.id} {...video} />);
}
