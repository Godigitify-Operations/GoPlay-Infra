import Link from "next/link";
import type { ComponentProps } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: "default" | "outline" | "secondary";
};

export function ButtonLink({
  className,
  variant = "default",
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(
        buttonVariants({ variant }),
        "h-11 px-5 text-base text-center",
        variant === "outline" && "text-foreground",
        className,
      )}
      {...props}
    />
  );
}
