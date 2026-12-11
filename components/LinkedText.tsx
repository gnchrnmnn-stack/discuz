import { splitLinks } from "@/lib/links";

// Plain text where every web address is clickable.
export function LinkedText({ text }: { text: string }) {
  return splitLinks(text).map((part, index) =>
    part.href ? (
      <a
        key={index}
        href={part.href}
        target="_blank"
        rel="noopener noreferrer nofollow"
        // relative z-10: stays clickable on top of a card that is itself one big link
        className="relative z-10 break-all text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-300"
      >
        {part.text}
      </a>
    ) : (
      part.text
    ),
  );
}
