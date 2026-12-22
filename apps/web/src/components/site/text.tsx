import { cn } from "@goplay/ui/lib/utils";

/**
 * Plain text from the admin, shown as paragraphs (a blank line starts a new one).
 * Rendered as text, never as HTML.
 */
export function Paragraphs({
  text,
  className,
}: {
  text: string | null | undefined;
  className?: string;
}) {
  if (!text) return null;
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <div className={cn("space-y-4 text-base leading-relaxed text-slate-brand", className)}>
      {paragraphs.map((p, i) => (
        <p key={i} className="whitespace-pre-line">
          {p}
        </p>
      ))}
    </div>
  );
}
