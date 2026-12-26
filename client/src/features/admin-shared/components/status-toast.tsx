"use client";

import type { IconType } from "react-icons";
import {
  HiOutlineInformationCircle,
  HiOutlineXCircle,
} from "react-icons/hi2";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

type StatusToastTone = "default" | "error";

interface StatusToastProps {
  title: string;
  description?: string;
  icon?: IconType;
  tone?: StatusToastTone;
}

export function StatusToast({
  title,
  description,
  icon,
  tone = "default",
}: StatusToastProps) {
  const isError = tone === "error";
  const Icon = icon ?? (isError ? HiOutlineXCircle : HiOutlineInformationCircle);

  return (
    <div
      className={cn(
        "font-fustat flex w-[360px] max-w-[calc(100vw-2rem)] items-center gap-3.5 rounded-xl border bg-linear-to-r via-card to-card px-4 py-3 text-card-foreground shadow-lg backdrop-blur-xs",
        isError
          ? "border-destructive/25 from-destructive/10 shadow-destructive/10"
          : "border-primary/25 from-primary/10 shadow-primary/10",
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full shadow-xs",
          isError
            ? "bg-destructive text-white"
            : "bg-primary text-primary-foreground",
        )}
      >
        <Icon className="size-4.5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        <p className="text-sm font-semibold leading-snug text-foreground">
          {title}
        </p>
        {description ? (
          <p className="text-xs leading-snug text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}

interface ShowStatusToastOptions extends StatusToastProps {
  id?: string | number;
}

export function showStatusToast({
  id,
  title,
  description,
  icon,
  tone,
}: ShowStatusToastOptions) {
  toast.custom(
    () => (
      <StatusToast
        title={title}
        description={description}
        icon={icon}
        tone={tone}
      />
    ),
    {
      id,
      unstyled: true,
      className: "bg-transparent! border-0! shadow-none! p-0!",
    },
  );
}
