import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

type AuthCardProps = {
  title: string;
  text: string;
  submit: string;
  links?: { label: string; href: string }[];
  children: ReactNode;
};

// Design only. Each form gets its Server Action when auth is built.
export function AuthCard({ title, text, submit, links, children }: AuthCardProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-xl border bg-card p-6 md:p-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{text}</p>
      </div>
      <form className="flex flex-col gap-5">
        {children}
        <Button type="button" className="h-11 text-base">
          {submit}
        </Button>
      </form>
      {links?.map((link) => (
        <Link key={link.href} href={link.href} className="font-semibold text-primary hover:underline">
          {link.label}
        </Link>
      ))}
    </div>
  );
}
