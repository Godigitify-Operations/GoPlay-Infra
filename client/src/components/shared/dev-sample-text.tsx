"use client";

/** Renders sample/demo marker text in local dev only — hidden in production builds. */
export function DevSampleText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  if (process.env.NODE_ENV === "production") return null;
  return <span className={className}>{children}</span>;
}
