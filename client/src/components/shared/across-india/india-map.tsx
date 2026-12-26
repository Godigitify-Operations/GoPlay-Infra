"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { geoContains, geoMercator, geoPath } from "d3-geo";
import Supercluster from "supercluster";
import { feature } from "topojson-client";
import { LuMinus, LuPlus } from "react-icons/lu";

import type { ProjectPin } from "@/content/company";
import { gsap, MOTION } from "@/lib/gsap";

const MAP_W = 540;
const MAP_H = 430;
const DELHI: [number, number] = [77.21, 28.61];

function distFromDelhi(lng: number, lat: number) {
  const dx = lng - DELHI[0];
  const dy = lat - DELHI[1];
  return Math.sqrt(dx * dx + dy * dy);
}

// Quadratic curved route path bending 18% perpendicular to chord
function curvedRoute(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const bend = Math.min(48, len * 0.18);
  const cx = mx - (dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

type IndiaTopology = Parameters<typeof feature>[0] & {
  objects: {
    states: Parameters<typeof feature>[1];
  };
};

type StateFeature = {
  type: "Feature";
  properties?: { st_nm?: string } | null;
  geometry: unknown;
};

type StateCollection = {
  type: "FeatureCollection";
  features: StateFeature[];
};

type PinProps = {
  pin: ProjectPin;
};

type IndiaMapProps = {
  pins: readonly ProjectPin[];
  ballStop?: boolean;
  compact?: boolean;
  onLoaded?: () => void;
};

export function IndiaMap({
  pins,
  ballStop = false,
  compact = false,
  onLoaded,
}: IndiaMapProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [topo, setTopo] = useState<IndiaTopology | null>(null);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<[number, number]>([MAP_W / 2, MAP_H / 2]);
  const [activePin, setActivePin] = useState<ProjectPin | null>(null);

  // Lazy-load TopoJSON when Card A nears the viewport.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    let cancelled = false;
    const loadMap = async () => {
      try {
        const res = await fetch("/maps/india-states.topo.json");
        if (!res.ok) return;
        const json = (await res.json()) as IndiaTopology;
        if (!cancelled) {
          setTopo(json);
          onLoaded?.();
        }
      } catch {
        // Keep clean skeleton if unavailable
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      loadMap();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          loadMap();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [onLoaded]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePin(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { stateFeatures, pathGen, projection, statesWithProjects, delhiPt } =
    useMemo(() => {
      if (!topo) {
        return {
          stateFeatures: [],
          pathGen: null,
          projection: null,
          statesWithProjects: new Set<number>(),
          delhiPt: null as [number, number] | null,
        };
      }

      const fc = feature(
        topo,
        topo.objects.states,
      ) as unknown as StateCollection;
      const proj = geoMercator().fitExtent(
        [
          [24, 16],
          [MAP_W - 24, MAP_H - 12],
        ],
        fc as unknown as Parameters<
          ReturnType<typeof geoMercator>["fitExtent"]
        >[1],
      );
      const gen = geoPath(proj);
      const hasPin = new Set<number>();

      fc.features.forEach((f, idx) => {
        if (
          pins.some((p) =>
            geoContains(
              f as unknown as Parameters<typeof geoContains>[0],
              [p.lng, p.lat],
            ),
          )
        ) {
          hasPin.add(idx);
        }
      });

      return {
        stateFeatures: fc.features,
        pathGen: gen,
        projection: proj,
        statesWithProjects: hasPin,
        delhiPt: proj(DELHI),
      };
    }, [topo, pins]);

  const clusterIndex = useMemo(() => {
    const index = new Supercluster<PinProps>({
      radius: 40,
      maxZoom: 8,
    });
    index.load(
      pins.map((pin) => ({
        type: "Feature" as const,
        properties: { pin },
        geometry: {
          type: "Point" as const,
          coordinates: [pin.lng, pin.lat],
        },
      })),
    );
    return index;
  }, [pins]);

  const clusterZoom = zoom === 1 ? 3 : zoom === 2 ? 4 : zoom === 3 ? 6 : 8;

  const clusters = useMemo(() => {
    const raw = clusterIndex.getClusters([67, 5, 98, 38], clusterZoom);
    return [...raw].sort((a, b) => {
      const [lngA, latA] = a.geometry.coordinates;
      const [lngB, latB] = b.geometry.coordinates;
      return distFromDelhi(lngA, latA) - distFromDelhi(lngB, latB);
    });
  }, [clusterIndex, clusterZoom]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const w = MAP_W / zoom;
    const h = MAP_H / zoom;
    const x = Math.max(0, Math.min(MAP_W - w, center[0] - w / 2));
    const y = Math.max(0, Math.min(MAP_H - h, center[1] - h / 2));
    const nextVB = `${x} ${y} ${w} ${h}`;

    if (window.matchMedia(MOTION.reducedQuery).matches) {
      svg.setAttribute("viewBox", nextVB);
      return;
    }

    gsap.to(svg, {
      attr: { viewBox: nextVB },
      duration: 0.6,
      ease: "power2.inOut",
      overwrite: "auto",
    });
  }, [zoom, center]);

  function handleZoomIn() {
    setActivePin(null);
    setZoom((z) => Math.min(4, z + 1));
  }

  function handleZoomOut() {
    setActivePin(null);
    setZoom((z) => {
      const next = Math.max(1, z - 1);
      if (next === 1) setCenter([MAP_W / 2, MAP_H / 2]);
      return next;
    });
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    if (e.deltaY < 0) handleZoomIn();
    else handleZoomOut();
  }

  function handleClusterClick(lng: number, lat: number) {
    if (!projection) return;
    const pt = projection([lng, lat]);
    if (!pt) return;
    setActivePin(null);
    setCenter([pt[0], pt[1]]);
    setZoom((z) => Math.min(4, z + 1));
  }

  const activeCoords = useMemo(() => {
    if (!activePin || !projection) return null;
    const pt = projection([activePin.lng, activePin.lat]);
    if (!pt) return null;
    const w = MAP_W / zoom;
    const h = MAP_H / zoom;
    const vx = Math.max(0, Math.min(MAP_W - w, center[0] - w / 2));
    const vy = Math.max(0, Math.min(MAP_H - h, center[1] - h / 2));
    return {
      leftPct: ((pt[0] - vx) / w) * 100,
      topPct: ((pt[1] - vy) / h) * 100,
    };
  }, [activePin, projection, zoom, center]);

  const invScale = 1 / Math.sqrt(zoom);

  return (
    <div
      ref={wrapRef}
      onWheel={handleWheel}
      onClick={(e) => {
        if ((e.target as Element).closest("[data-pin-trigger]")) return;
        setActivePin(null);
      }}
      className={
        compact
          ? "pointer-events-none relative h-full w-full overflow-hidden"
          : "relative mt-2 h-[320px] w-full flex-1 overflow-hidden md:h-auto"
      }
    >
      {!topo && (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center rounded-2xl bg-[#E9EFF6]/60"
        >
          <span className="size-16 animate-pulse rounded-full bg-[#CFE9C6]" />
        </div>
      )}

      {topo && pathGen && projection && (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="h-full w-full"
          role="img"
          aria-label="Map of India showing GoPlay project locations"
        >
          {/* India states (Survey of India boundary) */}
          <g>
            {stateFeatures.map((f, idx) => {
              const hasProj = statesWithProjects.has(idx);
              return (
                <path
                  key={f.properties?.st_nm ?? idx}
                  d={
                    pathGen(f as unknown as Parameters<typeof pathGen>[0]) ?? ""
                  }
                  data-map-state
                  data-has-project={hasProj ? "true" : "false"}
                  fill={hasProj ? "#CFE9C6" : "#E9EFF6"}
                  stroke="#FFFFFF"
                  strokeWidth={1.1 * invScale}
                />
              );
            })}
          </g>

          {/* Curved dashed routes from Delhi HQ to every cluster / pin */}
          {delhiPt && (
            <g aria-hidden="true">
              {clusters.map((item) => {
                const [lng, lat] = item.geometry.coordinates;
                const pt = projection([lng, lat]);
                if (!pt || distFromDelhi(lng, lat) < 1.2) return null;
                const props = item.properties as {
                  cluster?: boolean;
                  cluster_id?: number;
                  pin?: ProjectPin;
                };
                const routeKey = props.cluster
                  ? `route-cluster-${props.cluster_id ?? item.id ?? `${lng}-${lat}`}`
                  : `route-pin-${props.pin?.id ?? `${lng}-${lat}`}`;
                return (
                  <path
                    key={routeKey}
                    data-route
                    d={curvedRoute(delhiPt[0], delhiPt[1], pt[0], pt[1])}
                    fill="none"
                    stroke="#0033B8"
                    strokeOpacity="0.35"
                    strokeWidth={1.4 * invScale}
                    strokeDasharray={`${4 * invScale} ${4 * invScale}`}
                  />
                );
              })}
            </g>
          )}

          {/* Pins (blue teardrop) & clusters (Ink circle) */}
          <g>
            {clusters.map((item) => {
              const [lng, lat] = item.geometry.coordinates;
              const pt = projection([lng, lat]);
              if (!pt) return null;
              const [cx, cy] = pt;
              const props = item.properties as {
                cluster?: boolean;
                cluster_id?: number;
                point_count?: number;
                pin?: ProjectPin;
              };

              if (props.cluster && props.point_count) {
                const count = props.point_count;
                const isBig = count >= 10;
                const r = (isBig ? 17 : 13) * invScale;
                return (
                  <g
                    key={`cluster-${props.cluster_id ?? item.id ?? `${lng}-${lat}`}`}
                    data-pin
                    data-pin-trigger
                    role={compact ? undefined : "button"}
                    tabIndex={compact ? undefined : 0}
                    aria-label={
                      compact
                        ? undefined
                        : `${count} projects near this area, zoom in`
                    }
                    onClick={
                      compact
                        ? undefined
                        : () => handleClusterClick(lng, lat)
                    }
                    onKeyDown={
                      compact
                        ? undefined
                        : (e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleClusterClick(lng, lat);
                            }
                          }
                    }
                    className={
                      compact ? "outline-none" : "cursor-pointer outline-none"
                    }
                    transform={`translate(${cx}, ${cy})`}
                  >
                    {isBig && (
                      <circle
                        data-ripple
                        r={r}
                        fill="none"
                        stroke="#142438"
                        strokeWidth={2 * invScale}
                        opacity="0.45"
                        style={{ transformOrigin: "0px 0px" }}
                      />
                    )}
                    <circle
                      r={r}
                      fill="#142438"
                      stroke="#FFFFFF"
                      strokeWidth={2.2 * invScale}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FFFFFF"
                      fontSize={12 * invScale}
                      fontWeight="600"
                    >
                      {count}
                    </text>
                  </g>
                );
              }

              const pin = props.pin;
              if (!pin) return null;
              const s = 0.85 * invScale;

              return (
                <g
                  key={pin.id}
                  data-pin
                  data-pin-trigger
                  role={compact ? undefined : "button"}
                  tabIndex={compact ? undefined : 0}
                  aria-label={
                    compact ? undefined : `${pin.city}: ${pin.name}`
                  }
                  onClick={compact ? undefined : () => setActivePin(pin)}
                  onMouseEnter={compact ? undefined : () => setActivePin(pin)}
                  onFocus={compact ? undefined : () => setActivePin(pin)}
                  onKeyDown={
                    compact
                      ? undefined
                      : (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setActivePin(pin);
                          }
                        }
                  }
                  className={
                    compact ? "outline-none" : "cursor-pointer outline-none"
                  }
                  transform={`translate(${cx}, ${cy}) scale(${s})`}
                >
                  {/* Blue teardrop pin with white ring and white center dot */}
                  <path
                    d="M0 0 C-2 -6 -9 -10 -9 -16 A9 9 0 1 1 9 -16 C9 -10 2 -6 0 0 Z"
                    fill="#0033B8"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                  />
                  <circle cx="0" cy="-16" r="3" fill="#FFFFFF" />
                </g>
              );
            })}
          </g>

          {/* GoPlay HQ blue tag with short leader line next to Delhi */}
          {delhiPt && (
            <g
              data-hq-tag
              aria-hidden="true"
              transform={`translate(${delhiPt[0]}, ${delhiPt[1]})`}
            >
              <line
                x1={6 * invScale}
                y1={-4 * invScale}
                x2={22 * invScale}
                y2={-20 * invScale}
                stroke="#0033B8"
                strokeWidth={1.6 * invScale}
              />
              <rect
                x={22 * invScale}
                y={-32 * invScale}
                width={82 * invScale}
                height={22 * invScale}
                rx={11 * invScale}
                fill="#0033B8"
              />
              <text
                x={63 * invScale}
                y={-21 * invScale}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#FFFFFF"
                fontSize={10.5 * invScale}
                fontWeight="700"
                letterSpacing="0.06em"
              >
                GOPLAY HQ
              </text>
            </g>
          )}
        </svg>
      )}

      {/* Travelling match ball stop (Home only) anchored over the first city dot */}
      {ballStop && topo && projection && pins[0] ? (() => {
        const pt = projection([pins[0].lng, pins[0].lat]);
        if (!pt) return null;
        const w = MAP_W / zoom;
        const h = MAP_H / zoom;
        const vx = Math.max(0, Math.min(MAP_W - w, center[0] - w / 2));
        const vy = Math.max(0, Math.min(MAP_H - h, center[1] - h / 2));
        return (
          <span
            aria-hidden="true"
            data-ball-stop="map"
            data-ball-size="16"
            data-ball-kind="yellow"
            data-ball-mode="park"
            className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${((pt[0] - vx) / w) * 100}%`,
              top: `${((pt[1] - vy) / h) * 100}%`,
            }}
          />
        );
      })() : null}

      {/* Pin tooltip card */}
      {activePin && activeCoords && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-xl border border-[#DDE6EB] bg-white px-3.5 py-2.5 shadow-lg"
          style={{
            left: `${Math.max(18, Math.min(82, activeCoords.leftPct))}%`,
            top: `${Math.max(18, activeCoords.topPct - 6)}%`,
          }}
        >
          <p className="text-[14px] leading-snug font-semibold whitespace-nowrap text-[#142438]">
            {activePin.name}
          </p>
          <p className="text-[12px] whitespace-nowrap text-[#3A5B74]">
            {activePin.city} · {activePin.sport}
          </p>
        </div>
      )}

      {/* Zoom controls bottom-left */}
      {!compact && (
        <div className="absolute bottom-1 left-1 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 4}
            aria-label="Zoom in"
            className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#DDE6EB] bg-white text-[#142438] shadow-xs transition-colors hover:border-[#0033B8] hover:text-[#0033B8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <LuPlus aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#DDE6EB] bg-white text-[#142438] shadow-xs transition-colors hover:border-[#0033B8] hover:text-[#0033B8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <LuMinus aria-hidden className="size-4" />
          </button>
        </div>
      )}

      {/* Bottom-right hint (hidden on mobile) */}
      {!compact && (
        <p className="pointer-events-none absolute right-1 bottom-2 hidden text-[13px] text-[#3A5B74] md:block">
          Tap a number to zoom ·{" "}
          <strong className="font-semibold text-[#142438]">
            {pins.length}
          </strong>{" "}
          projects shown
        </p>
      )}
    </div>
  );
}
