"use client";

import { FaWhatsapp } from "react-icons/fa6";

type WhatsAppButtonProps = {
  phone: string;
};

export function WhatsAppButton({ phone }: WhatsAppButtonProps) {
  const digits = phone.replace(/\D/g, "");
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    "Hi GoPlay, I want a quote for a sports or play space.",
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-5 bottom-5 z-40 hidden size-14 items-center justify-center rounded-full bg-goplay-green text-white shadow-[0_10px_28px_-6px_rgba(27,152,0,0.55)] transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-goplay-green lg:flex"
    >
      <span
        aria-hidden="true"
        className="goplay-whatsapp-pulse pointer-events-none absolute inset-0 rounded-full bg-goplay-green"
      />
      <FaWhatsapp aria-hidden className="relative size-7" />
    </a>
  );
}
