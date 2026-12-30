import {
  LuBuilding2,
  LuCheck,
  LuGraduationCap,
  LuHouse,
  LuLandmark,
  LuLayers,
  LuMapPin,
  LuMedal,
  LuShieldCheck,
  LuStar,
  LuUsers,
  LuWrench,
} from "react-icons/lu";

export function IndustryIcon({
  name,
  className = "size-6",
}: {
  name: string;
  className?: string;
}) {
  const props = { "aria-hidden": true, className, strokeWidth: 1.4 };
  switch (name) {
    case "school":
      return <LuGraduationCap {...props} />;
    case "building":
      return <LuBuilding2 {...props} />;
    case "medal":
      return <LuMedal {...props} />;
    case "city":
      return <LuLandmark {...props} />;
    case "users":
      return <LuUsers {...props} />;
    case "star":
      return <LuStar {...props} />;
    case "home":
      return <LuHouse {...props} />;
    case "shield":
      return <LuShieldCheck {...props} />;
    case "layers":
      return <LuLayers {...props} />;
    case "check":
      return <LuCheck {...props} />;
    case "map-pin":
      return <LuMapPin {...props} />;
    case "wrench":
      return <LuWrench {...props} />;
    default:
      return <LuShieldCheck {...props} />;
  }
}

export function IndustryLabel({
  children,
  tone = "dark",
}: {
  children: React.ReactNode;
  tone?: "dark" | "light";
}) {
  return (
    <p
      data-reveal="eyebrow"
      className={
        tone === "light"
          ? "inline-flex items-center gap-2.5 text-[12px] font-extrabold tracking-[0.16em] text-white/90 uppercase"
          : "inline-flex items-center gap-2.5 text-[12px] font-extrabold tracking-[0.16em] text-goplay-ink uppercase"
      }
    >
      <span
        aria-hidden="true"
        className={
          tone === "light"
            ? "size-2 shrink-0 bg-goplay-yellow"
            : "size-2 shrink-0 bg-goplay-blue"
        }
      />
      <span>{children}</span>
    </p>
  );
}
