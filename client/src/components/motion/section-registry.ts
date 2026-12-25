"use client";

export type SectionTheme = "light" | "dark";

export type MatchPhase =
  | "kick-off"
  | "first-half"
  | "evening"
  | "half-time"
  | "second-half"
  | "floodlights"
  | "full-time";

export type SectionEntry = {
  id: string;
  name: string;
  theme: SectionTheme;
  minute: number;
  phase: MatchPhase;
  el: HTMLElement;
};

export function getPhaseForMinute(minute: number): MatchPhase {
  if (minute < 18) return "kick-off";
  if (minute < 36) return "first-half";
  if (minute < 52) return "evening";
  if (minute < 62) return "half-time";
  if (minute < 82) return "second-half";
  if (minute < 90) return "floodlights";
  return "full-time";
}

export function readSectionRegistry(
  root: ParentNode = document,
): SectionEntry[] {
  const nodes = Array.from(
    root.querySelectorAll<HTMLElement>("[data-section]"),
  );

  return nodes
    .map((el) => {
      const id = el.dataset.section ?? "";
      const name = el.dataset.name ?? id;
      const theme: SectionTheme =
        el.dataset.theme === "dark" ? "dark" : "light";
      const parsedMinute = Number(el.dataset.minute ?? "0");
      const minute = Number.isFinite(parsedMinute) ? parsedMinute : 0;

      return {
        id,
        name,
        theme,
        minute,
        phase: getPhaseForMinute(minute),
        el,
      };
    })
    .filter((entry) => entry.id.length > 0);
}
