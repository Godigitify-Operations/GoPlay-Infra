"use client";

import { useState } from "react";

import { LinkCardGrid, type LinkCard } from "@/components/sections/link-card-grid";
import { Input } from "@/components/ui/input";
import { searchCopy } from "@/content/en/pages";

export function SearchResults({ cards }: { cards: LinkCard[] }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const results = cards.filter((card) =>
    `${card.title} ${card.text ?? ""}`.toLowerCase().includes(term),
  );

  return (
    <>
      <div className="flex max-w-xl flex-col gap-1.5">
        <label htmlFor="site-search" className="font-medium">
          {searchCopy.label}
        </label>
        <Input
          id="site-search"
          type="search"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 px-3 md:text-base"
        />
      </div>
      <div aria-live="polite">
        {results.length === 0 && <p>{searchCopy.empty}</p>}
      </div>
      <LinkCardGrid cards={results} />
    </>
  );
}
