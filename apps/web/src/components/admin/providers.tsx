"use client";

import { Toaster } from "@goplay/ui/components/sonner";
import { TooltipProvider } from "@goplay/ui/components/tooltip";
import type { ReactNode } from "react";

import { QueryProvider } from "@/lib/query";

export function AdminProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <TooltipProvider>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </TooltipProvider>
    </QueryProvider>
  );
}
