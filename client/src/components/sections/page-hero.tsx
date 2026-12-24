import Image from "next/image";
import type { ReactNode } from "react";

type PageHeroProps = {
  title: string;
  text?: string;
  image?: string;
  children?: ReactNode;
};

export function PageHero({ title, text, image, children }: PageHeroProps) {
  return (
    <section className="bg-brand-navy px-5 py-12 text-brand-navy-foreground md:py-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-center">
        <div className="flex flex-1 flex-col gap-5">
          <h1 className="text-4xl font-bold tracking-tight text-balance text-primary-foreground md:text-5xl">
            {title}
          </h1>
          {text && <p className="max-w-xl text-lg">{text}</p>}
          {children && <div className="flex flex-wrap gap-3">{children}</div>}
        </div>
        {image && (
          <Image
            src={image}
            alt=""
            width={640}
            height={400}
            loading="eager"
            className="w-full flex-1 rounded-2xl md:w-1/2"
          />
        )}
      </div>
    </section>
  );
}
