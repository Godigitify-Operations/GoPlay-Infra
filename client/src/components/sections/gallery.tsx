import { MediaImage } from "@/components/sections/media-image";
import type { PublicMedia } from "@/lib/api/public";

/** First image large, the rest as a grid. Videos and 3D models come in step 6. */
export function Gallery({ items, alt }: { items: PublicMedia[]; alt: string }) {
  const images = items.filter((m) => m.type === "image");
  if (images.length === 0) {
    return <MediaImage media={null} alt={alt} className="aspect-[4/3]" />;
  }
  const [first, ...rest] = images;
  return (
    <div className="space-y-3">
      <MediaImage
        media={first}
        alt={alt}
        className="aspect-[4/3]"
        priority
        sizes="(min-width: 1024px) 50vw, 100vw"
      />
      {rest.length > 0 && (
        <div className="grid grid-cols-4 gap-3">
          {rest.slice(0, 8).map((m, i) => (
            <MediaImage
              key={m.url}
              media={m}
              alt={`${alt}, photo ${i + 2}`}
              className="aspect-square"
              sizes="12vw"
            />
          ))}
        </div>
      )}
    </div>
  );
}
