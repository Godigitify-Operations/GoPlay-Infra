"use client";

import Image from "next/image";
import Link from "next/link";
import {
  LuArmchair,
  LuArrowRight,
  LuBlocks,
  LuCircleDot,
  LuDribbble,
  LuFlag,
  LuFootprints,
  LuGrid2X2,
  LuLayers,
  LuPackage,
  LuShield,
  LuShirt,
  LuSquare,
  LuTarget,
  LuTrees,
  LuTrophy,
  LuUsers,
  LuZap,
} from "react-icons/lu";

import type { LineupProduct } from "@/content/home";
import { productGroups } from "@/content/home";

function PlaceholderIcon({
  name,
  color,
}: {
  name: string;
  color: string;
}) {
  const cls = "size-20 opacity-85";
  const props = { className: cls, strokeWidth: 1.3, style: { color } };

  switch (name) {
    case "cricket":
    case "trophy":
      return <LuTrophy {...props} />;
    case "football":
    case "volley":
    case "golf":
      return <LuCircleDot {...props} />;
    case "basketball":
      return <LuDribbble {...props} />;
    case "tennis":
    case "shuttle":
    case "hockey":
      return <LuFlag {...props} />;
    case "multi":
      return <LuGrid2X2 {...props} />;
    case "track":
    case "skate":
      return <LuFootprints {...props} />;
    case "kid":
    case "swing":
      return <LuTrees {...props} />;
    case "kabaddi":
    case "wrestle":
      return <LuUsers {...props} />;
    case "boxing":
      return <LuShield {...props} />;
    case "mat":
    case "vinyl":
    case "wood":
      return <LuLayers {...props} />;
    case "bench":
      return <LuArmchair {...props} />;
    case "soft":
      return <LuBlocks {...props} />;
    case "machine":
      return <LuTarget {...props} />;
    case "cage":
      return <LuSquare {...props} />;
    case "pole":
      return <LuZap {...props} />;
    case "shirt":
      return <LuShirt {...props} />;
    default:
      return <LuPackage {...props} />;
  }
}

type ProductCardProps = {
  product: LineupProduct;
  onClickCapture?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
};

export function ProductCard({ product, onClickCapture }: ProductCardProps) {
  const group =
    productGroups.find((g) => g.id === product.group) ?? productGroups[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      data-card
      data-flip-id={product.slug}
      onClickCapture={onClickCapture}
      style={{ scrollMarginInline: 56 }}
      className="group flex w-[250px] shrink-0 snap-start flex-col rounded-[22px] border border-[#E3E9EF] bg-white p-[10px] transition-[transform,box-shadow] duration-300 ease-out focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D] lg:w-[300px] lg:hover:-translate-y-1.5 lg:hover:shadow-[0_24px_44px_rgba(20,36,56,0.12)]"
    >
      {/* Visual: photo OR tinted placeholder */}
      <div
        className="relative flex h-[205px] w-full items-center justify-center overflow-hidden rounded-[14px] lg:h-[245px]"
        style={
          product.photo
            ? undefined
            : {
                background: `radial-gradient(circle at 50% 40%, #FFFFFF 0%, ${group.tint} 100%)`,
              }
        }
      >
        {product.photo ? (
          <Image
            src={product.photo}
            alt=""
            fill
            loading="lazy"
            draggable={false}
            sizes="(min-width: 1024px) 300px, 250px"
            className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.08]"
          />
        ) : (
          <div aria-hidden="true" className="transition-transform duration-500 ease-out group-hover:scale-105">
            <PlaceholderIcon name={product.icon} color={group.color} />
          </div>
        )}

        {/* Group tag pill */}
        <span
          className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-2xs"
          style={{ backgroundColor: group.tint, color: group.color }}
        >
          {group.name}
        </span>
      </div>

      {/* Text body */}
      <div className="flex flex-1 flex-col justify-between px-2.5 pt-4 pb-2">
        <div>
          <h3 className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-[#142438] lg:text-[20px]">
            {product.name}
          </h3>
          <p className="mt-1 truncate text-[13px] text-[#3A5B74] lg:text-[14px]">
            {product.spec}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-[14px] font-semibold text-[#0033B8]">
            Explore
          </span>
          <span className="flex size-[38px] items-center justify-center rounded-full border border-[#E3E9EF] text-[#0033B8] transition-colors duration-300 group-hover:border-[#0033B8] group-hover:bg-[#0033B8] group-hover:text-white">
            <LuArrowRight aria-hidden className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
