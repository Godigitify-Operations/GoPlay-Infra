"use client";

import { useSearchParams } from "next/navigation";

import { FormField } from "@/components/sections/form-field";
import { enquiryCopy as copy } from "@/content/en/enquiries";

const inrNum = new Intl.NumberFormat("en-IN");

function formatLabel(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === "basketball") return "Basketball";
  if (cleaned === "tennis") return "Tennis";
  if (cleaned === "pickleball") return "Pickleball";
  if (cleaned === "football") return "Football";
  if (cleaned === "box-cricket") return "Box cricket";
  if (cleaned === "playground") return "Playground";
  return raw;
}

export function QuotePrefillFields() {
  const params = useSearchParams();
  const surface = params.get("surface");
  const court = formatLabel(params.get("court"));
  const area = params.get("area");
  const surround = params.get("surround");
  const lines = params.get("lines");

  const sport = formatLabel(params.get("sport"));
  const lengthRaw = params.get("length");
  const widthRaw = params.get("width");
  const lengthNum = lengthRaw ? Number(lengthRaw) : NaN;
  const widthNum = widthRaw ? Number(widthRaw) : NaN;
  const hasPlannerSize =
    Boolean(sport) &&
    Number.isFinite(lengthNum) &&
    Number.isFinite(widthNum) &&
    lengthNum > 0 &&
    widthNum > 0;
  const plannerM2 = hasPlannerSize ? Math.round(lengthNum * widthNum) : 0;
  const plannerSqft = hasPlannerSize ? Math.round(lengthNum * widthNum * 10.7639) : 0;

  const hasColours = Boolean(court && area && surround);
  const messageLines: string[] = [];

  if (hasPlannerSize) {
    messageLines.push(
      `Planned sport: ${sport}`,
      `Estimated size: ${lengthNum} m × ${widthNum} m (${inrNum.format(plannerSqft)} sq ft / ${inrNum.format(plannerM2)} m²)`,
    );
  }
  if (hasColours) {
    messageLines.push(
      `Surface: ${surface === "acrylic" ? "PU / acrylic" : surface ?? "PU / acrylic"}`,
      `Court: ${court}`,
      `Playing area: ${area}`,
      `Surround: ${surround}`,
    );
    if (lines) messageLines.push(`Lines: ${lines}`);
  }

  const prefillMessage = messageLines.length ? `${messageLines.join("\n")}\n` : undefined;

  return (
    <>
      {hasPlannerSize ? (
        <div className="rounded-lg border border-[#DDE6EB] bg-[#F5F7FA] px-4 py-3 text-[14px] text-[#142438]">
          <p className="font-semibold">Planned ground size</p>
          <p className="mt-0.5 text-[#4A5B73]">
            {sport} · <span className="font-medium text-[#142438]">{lengthNum} m × {widthNum} m</span> ·{" "}
            {inrNum.format(plannerSqft)} sq ft ({inrNum.format(plannerM2)} m²)
          </p>
        </div>
      ) : null}

      {hasColours ? (
        <div className="rounded-lg border border-[#DDE6EB] bg-[#F5F7FA] px-4 py-3 text-[14px] text-[#142438]">
          <p className="font-semibold">Selected court colours</p>
          <p className="mt-0.5 text-[#4A5B73]">
            {court} · Playing area: <span className="font-medium text-[#142438]">{area}</span> · Surround:{" "}
            <span className="font-medium text-[#142438]">{surround}</span>
            {lines ? (
              <>
                {" "}
                · Lines: <span className="font-medium text-[#142438]">{lines}</span>
              </>
            ) : null}
          </p>
        </div>
      ) : null}

      <FormField
        key={prefillMessage ?? "empty-message"}
        label={copy.message}
        name="message"
        type="textarea"
        optional
        defaultValue={prefillMessage}
      />
    </>
  );
}
