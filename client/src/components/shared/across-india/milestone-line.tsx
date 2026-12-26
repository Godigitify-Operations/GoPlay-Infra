"use client";

type Milestone = {
  year: string;
  label: string;
};

type MilestoneLineProps = {
  milestones: readonly Milestone[];
};

export function MilestoneLine({ milestones }: MilestoneLineProps) {
  return (
    <div className="relative mt-auto pt-3">
      <div className="relative">
        {/* Years row */}
        <div className="mb-2 flex items-center justify-between">
          {milestones.map((m) => (
            <span key={`y-${m.year}`} className="text-[12px] font-semibold text-[#142438]">
              {m.year}
            </span>
          ))}
        </div>

        {/* Track + green progress overlay + dots + Sun Yellow rolling ball */}
        <div className="relative flex h-4 items-center justify-between">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#DDE6EB]"
          />
          <span
            data-progress
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 origin-left bg-[#1B9800] will-change-transform"
          />

          {milestones.map((m) => (
            <span
              key={`d-${m.year}`}
              data-milestone
              className="relative z-10 block size-[12px] rounded-full border-[3px] border-[#1B9800] bg-white will-change-transform"
            />
          ))}

          {/* 16px Sun Yellow rolling ball */}
          <span
            data-ball
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-full z-20 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#142438] bg-[#FFCC0D] shadow-xs will-change-transform"
          />
        </div>

        {/* Labels row */}
        <div className="mt-2.5 flex items-center justify-between">
          {milestones.map((m) => (
            <span
              key={`l-${m.year}`}
              className="text-[12px] whitespace-nowrap text-[#3A5B74]"
            >
              {m.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
