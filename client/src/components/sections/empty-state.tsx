import { ButtonLink } from "@/components/sections/button-link";

type EmptyStateProps = {
  title: string;
  text: string;
  href?: string;
  action?: string;
};

export function EmptyState({ title, text, href, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border bg-card p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-muted-foreground">{text}</p>
      {href && action && <ButtonLink href={href}>{action}</ButtonLink>}
    </div>
  );
}
