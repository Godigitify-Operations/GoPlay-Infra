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
    <div className="font-fustat flex w-[360px] max-w-[calc(100vw-2rem)] items-center gap-3.5 rounded-lg border border-sidebar-foreground/15 bg-linear-to-r from-sidebar-accent via-sidebar to-sidebar px-4 py-3.5 text-sidebar-foreground shadow-xl">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sidebar-foreground/12 ring-1 ring-sidebar-foreground/15">
        <Icon className="size-5 text-sidebar-primary" />
      </span>
      <div className="flex min-w-0 flex-col items-start gap-0.5">
        <p className="text-sm font-semibold leading-snug text-sidebar-primary">
          {title}
        </p>
        {description ? (
          <p className="text-xs leading-snug text-sidebar-foreground/75">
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
