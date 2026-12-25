"use client";

import type { IconType } from "react-icons";
import { HiOutlineInformationCircle } from "react-icons/hi2";
import { toast } from "sonner";

interface StatusToastProps {
  title: string;
  description?: string;
  icon?: IconType;
}

export function StatusToast({
  title,
  description,
  icon: Icon = HiOutlineInformationCircle,
}: StatusToastProps) {
  return (
    <div className="font-fustat flex w-[360px] max-w-[calc(100vw-2rem)] items-center gap-3.5 rounded-xl border border-primary/25 bg-linear-to-r from-primary/10 via-card to-card px-4 py-3 text-card-foreground shadow-lg shadow-primary/10 backdrop-blur-xs">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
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
}: ShowStatusToastOptions) {
  toast.custom(
    () => (
      <StatusToast title={title} description={description} icon={icon} />
    ),
    {
      id,
      unstyled: true,
      className: "bg-transparent! border-0! shadow-none! p-0!",
    },
  );
}
