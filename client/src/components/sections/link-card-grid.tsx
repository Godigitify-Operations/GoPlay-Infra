import Image from "next/image";
import Link from "next/link";

export type LinkCard = {
  href: string;
  title: string;
  text?: string;
  image: string;
};

export function LinkCardGrid({ cards }: { cards: LinkCard[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {cards.map((card) => (
        <li key={card.href}>
          <Link
            href={card.href}
            className="flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary"
          >
            <Image src={card.image} alt="" width={640} height={400} className="w-full" />
            <span className="flex flex-col gap-1 p-3 sm:p-4">
              <span className="font-semibold sm:text-lg">{card.title}</span>
              {card.text && (
                <span className="text-sm text-muted-foreground sm:text-base">{card.text}</span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
