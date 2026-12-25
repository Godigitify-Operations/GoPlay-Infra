"use client";

import { useEffect, useRef } from "react";
import { LuX } from "react-icons/lu";

export type VideoModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  videoUrl: string;
  captionsUrl?: string;
};

function getYouTubeNoCookieEmbed(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname.startsWith("/embed/")) {
        const id = parsed.pathname.split("/embed/")[1]?.split("/")[0];
        return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null;
      }
      const v = parsed.searchParams.get("v");
      return v ? `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0` : null;
    }
    if (host === "youtu.be") {
      const id = parsed.pathname.replace(/^\//, "").split("/")[0];
      return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null;
    }
    if (host === "youtube-nocookie.com" && parsed.pathname.startsWith("/embed/")) {
      return `${parsed.origin}${parsed.pathname}?autoplay=1&rel=0`;
    }
  } catch {
    return null;
  }
  return null;
}

export function VideoModal({
  open,
  onClose,
  title,
  videoUrl,
  captionsUrl,
}: VideoModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) return null;

  const embedUrl = getYouTubeNoCookieEmbed(videoUrl);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="video-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="fixed inset-0 z-50 m-auto w-[min(92vw,880px)] overflow-hidden rounded-[22px] bg-[#0B1628] p-0 text-white shadow-2xl backdrop:bg-[#0B1628]/80 backdrop:backdrop-blur-sm open:animate-in open:fade-in-0 open:zoom-in-95 motion-reduce:animate-none"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <h2
          id="video-modal-title"
          className="truncate pr-4 text-[15px] font-semibold text-white"
        >
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white hover:text-[#142438] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D]"
        >
          <LuX className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      </div>

      <div className="relative aspect-video w-full bg-black">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <video
            src={videoUrl}
            controls
            autoPlay
            playsInline
            className="h-full w-full"
          >
            {captionsUrl ? (
              <track kind="captions" src={captionsUrl} label="English" default />
            ) : null}
          </video>
        )}
      </div>
    </dialog>
  );
}
