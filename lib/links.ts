// Finds links inside plain text people typed, and works out which ones are YouTube videos.

export type TextPart = { text: string; href?: string }; // href is set when the part is a link
export type Video = { id: string; start: number }; // start = second to begin playing at

// http(s)://…, www.…, or a YouTube address typed without https://
const LINK = /\b(?:https?:\/\/|www\.|(?:m\.|music\.)?youtube\.com\/|youtu\.be\/)[^\s<>"]+/gi;

// Splits "Look https://a.com now" into "Look ", a link, and " now".
export function splitLinks(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let end = 0;

  for (const match of text.matchAll(LINK)) {
    const link = trimPunctuation(match[0]);
    const href = /^https?:\/\//i.test(link) ? link : `https://${link}`;
    if (!URL.canParse(href)) continue;

    if (match.index > end) parts.push({ text: text.slice(end, match.index) });
    parts.push({ text: link, href });
    end = match.index + link.length;
  }

  if (end < text.length) parts.push({ text: text.slice(end) });
  return parts;
}

// "(see https://a.com)." -> the ")." belongs to the sentence, not to the link.
function trimPunctuation(link: string) {
  return link.replace(link.includes("(") ? /[.,!?;:'\]}]+$/ : /[.,!?;:'\]})]+$/, "");
}

// Every YouTube video linked in the text, each one once.
export function findVideos(text: string): Video[] {
  const videos = new Map<string, Video>();
  for (const { href } of splitLinks(text)) {
    const video = href ? parseYouTube(href) : null;
    if (video && !videos.has(video.id)) videos.set(video.id, video);
  }
  return [...videos.values()];
}

// Understands watch?v=…, youtu.be/…, /shorts/…, /live/… and /embed/… links.
function parseYouTube(href: string): Video | null {
  const url = new URL(href);
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const [first, second] = url.pathname.split("/").filter(Boolean);

  let id: string | null | undefined;
  if (host === "youtu.be") id = first;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (first === "watch") id = url.searchParams.get("v");
    else if (["shorts", "live", "embed"].includes(first)) id = second;
  }
  if (!id || !/^[\w-]{11}$/.test(id)) return null;

  return { id, start: parseTime(url.searchParams.get("t") ?? url.searchParams.get("start") ?? "") };
}

// "90", "90s" or "1h2m3s" -> seconds
function parseTime(time: string) {
  const match = time.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (!match) return 0;
  const [, hours, minutes, seconds] = match;
  return Number(hours ?? 0) * 3600 + Number(minutes ?? 0) * 60 + Number(seconds ?? 0);
}
