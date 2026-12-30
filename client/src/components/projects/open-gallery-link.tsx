"use client";

export function OpenGalleryLink({ photoCount }: { photoCount: number }) {
  return (
    <a
      href="#gallery"
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new Event("goplay:open-project-gallery"));
      }}
      className="inline-flex h-[54px] items-center justify-center rounded-full border-[1.5px] border-white/60 bg-white/10 px-6 text-[14.5px] font-bold text-white backdrop-blur-md transition-colors hover:bg-white/20"
    >
      {`See all ${photoCount} photos`}
    </a>
  );
}
