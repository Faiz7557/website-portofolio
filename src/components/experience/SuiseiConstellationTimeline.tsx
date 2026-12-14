"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowDownUp,
  Briefcase,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";
import type { ExperienceItem, ExperienceTrack } from "@/data/types";
import { cn } from "@/lib/utils";

export interface SuiseiConstellationTimelineProps {
  items: ExperienceItem[];
  activeTrack: "all" | ExperienceTrack;
  onTrackChange: (track: "all" | ExperienceTrack) => void;
  sortOrder: "latest" | "chronological";
  onSortOrderChange: (order: "latest" | "chronological") => void;
  highlightedId?: string | null;
}

interface CurveSample {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface PathGeometry {
  width: number;
  height: number;
  isMobile: boolean;
  d: string;
  nodes: { x: number; y: number }[];
}

const TRACK_META: Record<
  ExperienceTrack,
  { label: string; icon: typeof Briefcase }
> = {
  industry: { label: "Industry", icon: Briefcase },
  teaching: { label: "Teaching", icon: GraduationCap },
  leadership: { label: "Leadership", icon: Users },
};

const AMBIENT_STARS = [
  { top: "6%", left: "8%", size: 42, delay: "0s", flip: false },
  { top: "22%", right: "7%", size: 54, delay: "-6s", flip: true },
  { top: "44%", left: "6%", size: 36, delay: "-11s", flip: false },
  { top: "63%", right: "9%", size: 48, delay: "-4s", flip: true },
  { top: "80%", left: "10%", size: 40, delay: "-15s", flip: false },
  { top: "92%", right: "12%", size: 34, delay: "-9s", flip: true },
] as const;

function binarySearchSampleByY(samples: CurveSample[], targetY: number): number {
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].y < targetY) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

export function SuiseiConstellationTimeline({
  items,
  activeTrack,
  onTrackChange,
  sortOrder,
  onSortOrderChange,
  highlightedId,
}: SuiseiConstellationTimelineProps) {
  const gradId = useId();
  const cometGradId = useId();

  const visibleItems = useMemo(() => {
    if (activeTrack === "all") return items;
    return items.filter((item) => item.track === activeTrack);
  }, [items, activeTrack]);

  const counts = useMemo(() => {
    return {
      all: items.length,
      industry: items.filter((i) => i.track === "industry").length,
      teaching: items.filter((i) => i.track === "teaching").length,
      leadership: items.filter((i) => i.track === "leadership").length,
    };
  }, [items]);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const measurePathRef = useRef<SVGPathElement>(null);
  const trailOuterRef = useRef<HTMLDivElement>(null);
  const trailInnerRef = useRef<HTMLDivElement>(null);
  const cometRef = useRef<HTMLDivElement>(null);
  const cometInnerRef = useRef<HTMLDivElement>(null);
  const particleLayerRef = useRef<HTMLDivElement>(null);

  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const medallionRefs = useRef<(HTMLDivElement | null)[]>([]);

  const samplesRef = useRef<CurveSample[]>([]);
  const nodePositionsRef = useRef<{ x: number; y: number }[]>([]);
  const activeStatesRef = useRef<boolean[]>([]);
  const lastEmitRef = useRef<{ x: number; y: number }>({ x: -999, y: -999 });
  const stageSizeRef = useRef<{ width: number; height: number; isMobile: boolean }>({
    width: 1080,
    height: 1600,
    isMobile: false,
  });

  const [geometry, setGeometry] = useState<PathGeometry>({
    width: 0,
    height: 0,
    isMobile: false,
    d: "",
    nodes: [],
  });
  const [sectionInView, setSectionInView] = useState(false);
  const [activeRailIdx, setActiveRailIdx] = useState(-1);

  const spawnStardust = useCallback((x: number, y: number) => {
    const layer = particleLayerRef.current;
    if (!layer || layer.childElementCount > 28) return;

    for (let i = 0; i < 2; i++) {
      const mote = document.createElement("i");
      mote.className = "suisei-stardust";
      const dx = (i === 0 ? -1 : 1) * (12 + Math.random() * 18);
      const size = 6 + Math.random() * 5;
      mote.style.left = `${x}px`;
      mote.style.top = `${y}px`;
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.borderRadius = i === 0 ? "9999px" : "2px";
      mote.style.transformOrigin = "center";
      mote.style.background =
        i === 0 ? "var(--suisei-star)" : "var(--suisei-secondary)";
      mote.style.boxShadow = "0 0 10px var(--suisei-glow-strong)";
      mote.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      layer.appendChild(mote);

      const cleanup = () => mote.remove();
      mote.addEventListener("animationend", cleanup, { once: true });
      window.setTimeout(cleanup, 1500);
    }
  }, []);

  const spawnStarburst = useCallback((x: number, y: number) => {
    const layer = particleLayerRef.current;
    if (!layer || layer.childElementCount > 44) return;

    const count = 8;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const dist = 36 + Math.random() * 26;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;

      const spk = document.createElement("span");
      spk.className = "suisei-starburst";
      spk.textContent = "✦";
      spk.style.left = `${x}px`;
      spk.style.top = `${y}px`;
      spk.style.fontSize = `${10 + Math.round(Math.random() * 5)}px`;
      spk.style.lineHeight = "1";
      spk.style.color =
        i % 2 === 0 ? "var(--suisei-primary)" : "var(--suisei-star)";
      spk.style.textShadow = "0 0 10px var(--suisei-glow-strong)";
      spk.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      spk.style.setProperty("--dy", `${dy.toFixed(1)}px`);
      layer.appendChild(spk);

      const cleanup = () => spk.remove();
      spk.addEventListener("animationend", cleanup, { once: true });
      window.setTimeout(cleanup, 1050);
    }
  }, []);

  const applyDomScrollFrame = useCallback(
    (emitParticles: boolean): number => {
      const stage = stageRef.current;
      const samples = samplesRef.current;
      if (!stage || samples.length === 0) return -1;

      const { height: stageH, isMobile } = stageSizeRef.current;
      if (stageH <= 0) return -1;

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const rect = stage.getBoundingClientRect();
      const focalY = prefersReduced
        ? stageH
        : Math.min(
            Math.max(16, window.innerHeight * 0.52 - rect.top),
            stageH - 16
          );

      const idx = binarySearchSampleByY(samples, focalY);
      const sample = samples[idx] ?? samples[samples.length - 1];

      const maskOffsetY = Math.max(0, stageH - sample.y);
      if (trailOuterRef.current && trailInnerRef.current) {
        trailOuterRef.current.style.transform = `translate3d(0px, -${maskOffsetY.toFixed(2)}px, 0px)`;
        trailInnerRef.current.style.transform = `translate3d(0px, ${maskOffsetY.toFixed(2)}px, 0px)`;
      }

      if (cometRef.current && cometInnerRef.current) {
        const half = isMobile ? 22 : 28;
        cometRef.current.style.transform = `translate3d(${(sample.x - half).toFixed(2)}px, ${(sample.y - half).toFixed(2)}px, 0px)`;

        if (isMobile) {
          cometInnerRef.current.style.transform = "scaleX(1) rotate(0deg)";
        } else {
          const facing = sample.dx < -0.18 ? -1 : 1;
          const bank = Math.max(
            -18,
            Math.min(18, (Math.abs(sample.dx) / (Math.abs(sample.dy) + 0.001)) * 11)
          );
          cometInnerRef.current.style.transform = `scaleX(${facing}) rotate(${bank.toFixed(1)}deg)`;
        }
      }

      if (emitParticles && !prefersReduced) {
        const dist = Math.hypot(
          sample.x - lastEmitRef.current.x,
          sample.y - lastEmitRef.current.y
        );
        if (dist >= 28 && rect.top < window.innerHeight && rect.bottom > 0) {
          lastEmitRef.current = { x: sample.x, y: sample.y };
          spawnStardust(sample.x, sample.y);
        }
      }

      const nodes = nodePositionsRef.current;
      let highestActive = -1;
      for (let i = 0; i < visibleItems.length; i++) {
        const li = itemRefs.current[i];
        const pos = nodes[i];
        if (!li || !pos) continue;

        const shouldBeOn = prefersReduced ? true : sample.y >= pos.y - 26;
        const wasOn = activeStatesRef.current[i] ?? false;

        if (shouldBeOn !== wasOn) {
          activeStatesRef.current[i] = shouldBeOn;
          li.classList.toggle("on", shouldBeOn);
          if (shouldBeOn && emitParticles && !prefersReduced) {
            spawnStarburst(pos.x, pos.y);
          }
        } else if (li.classList.contains("on") !== shouldBeOn) {
          li.classList.toggle("on", shouldBeOn);
        }

        if (shouldBeOn) {
          highestActive = i;
        }
      }

      return highestActive;
    },
    [spawnStarburst, spawnStardust, visibleItems.length]
  );

  const updateScrollFrame = useCallback(
    (emitParticles: boolean) => {
      const highestActive = applyDomScrollFrame(emitParticles);
      setActiveRailIdx((prev) => (prev === highestActive ? prev : highestActive));
    },
    [applyDomScrollFrame]
  );

  // Measure layout and build cubic-Bezier S-curve path
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const measure = () => {
      const stageRect = stage.getBoundingClientRect();
      const width = stageRect.width;
      const height = stageRect.height;
      if (width <= 0 || height <= 0) return;

      const isSingleRail =
        typeof window !== "undefined" ? window.innerWidth < 1024 : width < 820;
      const nodes: { x: number; y: number }[] = [];

      for (let i = 0; i < visibleItems.length; i++) {
        const med = medallionRefs.current[i];
        if (!med) continue;
        const mRect = med.getBoundingClientRect();
        nodes.push({
          x: mRect.left - stageRect.left + mRect.width / 2,
          y: mRect.top - stageRect.top + mRect.height / 2,
        });
      }

      const railFallbackX = width < 640 ? 30 : 44;
      const startX = isSingleRail ? (nodes[0]?.x ?? railFallbackX) : width / 2;
      const startY = 16;
      const endX = isSingleRail ? (nodes.at(-1)?.x ?? railFallbackX) : width / 2;
      const endY = Math.max(startY + 24, height - 16);

      let d = `M ${startX.toFixed(1)} ${startY.toFixed(1)}`;
      let prevX = startX;
      let prevY = startY;

      for (const pt of nodes) {
        const dy = Math.max(24, pt.y - prevY);
        const c1y = prevY + dy * 0.55;
        const c2y = pt.y - dy * 0.55;
        d += ` C ${prevX.toFixed(1)} ${c1y.toFixed(1)}, ${pt.x.toFixed(1)} ${c2y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        prevX = pt.x;
        prevY = pt.y;
      }

      const tailDy = Math.max(24, endY - prevY);
      d += ` C ${prevX.toFixed(1)} ${(prevY + tailDy * 0.55).toFixed(1)}, ${endX.toFixed(1)} ${(endY - tailDy * 0.55).toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;

      stageSizeRef.current = { width, height, isMobile: isSingleRail };
      nodePositionsRef.current = nodes;
      setGeometry({ width, height, isMobile: isSingleRail, d, nodes });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => ro.disconnect();
  }, [visibleItems]);

  // Sample points along measured SVG path whenever path changes
  useLayoutEffect(() => {
    const pathEl = measurePathRef.current;
    if (!pathEl || !geometry.d) {
      samplesRef.current = [];
      return;
    }

    const totalLen = pathEl.getTotalLength();
    if (!Number.isFinite(totalLen) || totalLen <= 0) return;

    const count = 240;
    const nextSamples: CurveSample[] = [];
    for (let i = 0; i <= count; i++) {
      const len = (i / count) * totalLen;
      const p = pathEl.getPointAtLength(len);
      const pAhead = pathEl.getPointAtLength(Math.min(totalLen, len + 2));
      const pBehind = pathEl.getPointAtLength(Math.max(0, len - 2));
      nextSamples.push({
        x: p.x,
        y: p.y,
        dx: pAhead.x - pBehind.x,
        dy: pAhead.y - pBehind.y,
      });
    }
    samplesRef.current = nextSamples;
    activeStatesRef.current = new Array(visibleItems.length).fill(false);
    applyDomScrollFrame(false);
    const rafId = window.requestAnimationFrame(() => updateScrollFrame(false));
    return () => window.cancelAnimationFrame(rafId);
  }, [applyDomScrollFrame, geometry.d, updateScrollFrame, visibleItems.length]);

  // Scroll + Resize listener via requestAnimationFrame
  useEffect(() => {
    let raf = 0;
    let pendingEmit = false;

    const schedule = (emit: boolean) => {
      if (emit) pendingEmit = true;
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const shouldEmit = pendingEmit;
        pendingEmit = false;
        updateScrollFrame(shouldEmit);
      });
    };

    const onScroll = () => schedule(true);
    const onResize = () => schedule(false);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    schedule(false);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [updateScrollFrame]);

  // Track section visibility for floating desktop progress rail
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setSectionInView(entry.isIntersecting),
      { threshold: 0.04 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const jumpToMilestone = (id: string) => {
    const target = document.getElementById(`exp-${id}`);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section
      aria-label="Starlight Experience Constellation"
      className="space-y-6"
      ref={sectionRef}
    >
      {/* Controls Bar: Track Filter + Chronological Order */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          aria-label="Filter experience by track"
          className="flex flex-wrap items-center gap-1.5"
          role="group"
        >
          {(
            [
              { key: "all", label: "All Tracks", count: counts.all },
              { key: "industry", label: "Industry", count: counts.industry },
              { key: "teaching", label: "Teaching", count: counts.teaching },
              { key: "leadership", label: "Leadership", count: counts.leadership },
            ] as const
          ).map((tab) => {
            const isSelected = activeTrack === tab.key;
            return (
              <button
                aria-pressed={isSelected}
                className={cn(
                  "inline-flex h-8.5 items-center gap-1.5 rounded-[8px] px-3 text-[12.5px] transition-all duration-150 cursor-pointer",
                  isSelected
                    ? "bg-[#1E66E0] text-white font-medium shadow-[0_6px_18px_-6px_rgba(30,102,224,0.65)] dark:bg-[#E2C275] dark:text-[#0b1120] dark:shadow-[0_6px_20px_-6px_rgba(226,194,117,0.55)]"
                    : "bg-card border border-hairline text-secondary hover:text-ink hover:border-strong"
                )}
                key={tab.key}
                onClick={() => onTrackChange(tab.key)}
                type="button"
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "font-mono text-[11px] tabular-nums",
                    isSelected
                      ? "text-white/80 dark:text-[#0b1120]/75"
                      : "text-muted"
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          aria-label="Toggle timeline chronological order"
          className="inline-flex h-8.5 w-fit items-center gap-2 rounded-[8px] border border-hairline bg-card px-3 font-mono text-[11.5px] text-secondary transition-colors hover:border-strong hover:text-ink cursor-pointer"
          onClick={() =>
            onSortOrderChange(
              sortOrder === "latest" ? "chronological" : "latest"
            )
          }
          type="button"
        >
          <ArrowDownUp className="size-3.5 text-[var(--suisei-primary)]" />
          <span>
            {sortOrder === "latest"
              ? "Order: Latest First"
              : "Order: 2023 → Present"}
          </span>
        </button>
      </div>

      {/* Celestial Constellation Stage */}
      <div
        className="relative overflow-hidden rounded-[22px] border border-[#1E66E0]/18 px-3 py-10 sm:px-6 sm:py-14 md:px-10 dark:border-[#E2C275]/18"
        style={{ background: "var(--suisei-stage-bg)" }}
      >
        {/* Ambient Celestial Background Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="suisei-astrolabe absolute inset-0" />
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#60A5FA]/18 blur-[95px] dark:bg-[#38BDF8]/12" />
          <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-[#1E66E0]/12 blur-[110px] dark:bg-[#E2C275]/12" />
          <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#E2C275]/16 blur-[100px] dark:bg-[#60A5FA]/10" />

          {/* Orbiting Astrolabe Rings */}
          <div className="suisei-orbit-spin absolute -top-28 -right-28 h-[340px] w-[340px] rounded-full border border-dashed border-[#1E66E0]/18 dark:border-[#E2C275]/15" />
          <div className="absolute -bottom-32 -left-28 h-[320px] w-[320px] rounded-full border border-[#1E66E0]/12 dark:border-[#38BDF8]/12" />

          {/* Drifting Translucent 4-Point Stars (Mirroring Anavafest .shadows) */}
          {AMBIENT_STARS.map((star, idx) => (
            <svg
              className="suisei-drift absolute text-[#1E66E0]/12 dark:text-[#E2C275]/14"
              height={star.size}
              key={idx}
              style={{
                top: star.top,
                left: "left" in star ? star.left : undefined,
                right: "right" in star ? star.right : undefined,
                animationDelay: star.delay,
                transform: star.flip ? "scaleX(-1)" : undefined,
              }}
              viewBox="0 0 40 40"
              width={star.size}
            >
              <path
                d="M20 2 L23.5 16.5 L38 20 L23.5 23.5 L20 38 L16.5 23.5 L2 20 L16.5 16.5 Z"
                fill="currentColor"
              />
            </svg>
          ))}
        </div>

        {/* Measured Stage Container */}
        <div className="relative mx-auto max-w-[1060px]" ref={stageRef}>
          {/* 1. Base Dotted Constellation Guide Path */}
          {geometry.d && geometry.width > 0 && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              height={geometry.height}
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              width={geometry.width}
            >
              <path
                className="fill-none stroke-[#1E66E0]/28 dark:stroke-[#E2C275]/26"
                d={geometry.d}
                ref={measurePathRef}
                strokeDasharray="2 14"
                strokeLinecap="round"
                strokeWidth={3.5}
              />
            </svg>
          )}

          {/* 2. Dual-Translate Clipped Glowing Wake Trail (Exact Anavafest GPU Clipping) */}
          {geometry.d && geometry.width > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
              ref={trailOuterRef}
              style={{ willChange: "transform" }}
            >
              <div
                className="h-full w-full"
                ref={trailInnerRef}
                style={{ willChange: "transform" }}
              >
                <svg
                  className="h-full w-full overflow-visible"
                  height={geometry.height}
                  viewBox={`0 0 ${geometry.width} ${geometry.height}`}
                  width={geometry.width}
                >
                  <defs>
                    <linearGradient
                      gradientUnits="userSpaceOnUse"
                      id={gradId}
                      x1="0"
                      x2="0"
                      y1="0"
                      y2={geometry.height}
                    >
                      <stop
                        className="[stop-color:#1E66E0] dark:[stop-color:#E2C275]"
                        offset="0%"
                      />
                      <stop
                        className="[stop-color:#60A5FA] dark:[stop-color:#38BDF8]"
                        offset="52%"
                      />
                      <stop
                        className="[stop-color:#C99738] dark:[stop-color:#818CF8]"
                        offset="100%"
                      />
                    </linearGradient>
                  </defs>
                  {/* Soft Outer Starlight Aura */}
                  <path
                    d={geometry.d}
                    fill="none"
                    opacity={0.24}
                    stroke={`url(#${gradId})`}
                    strokeLinecap="round"
                    strokeWidth={26}
                    style={{ filter: "blur(5px)" }}
                  />
                  {/* Crisp Starlight Core */}
                  <path
                    d={geometry.d}
                    fill="none"
                    opacity={0.86}
                    stroke={`url(#${gradId})`}
                    strokeLinecap="round"
                    strokeWidth={5.5}
                    style={{
                      filter: "drop-shadow(0 0 8px var(--suisei-glow-strong))",
                    }}
                  />
                </svg>
              </div>
            </div>
          )}

          {/* 3. Wake Stardust & Activation Starburst Particle Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-visible"
            ref={particleLayerRef}
          />

          {/* 4. Path-Following Hoshimachi Suisei Comet Emblem */}
          {geometry.d && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-30 size-[44px] lg:size-[56px]"
              ref={cometRef}
              style={{ willChange: "transform" }}
            >
              <div
                className="relative h-full w-full transition-transform duration-300 ease-out"
                ref={cometInnerRef}
              >
                <svg
                  className="suisei-bob h-full w-full overflow-visible drop-shadow-[0_6px_16px_var(--suisei-glow-strong)]"
                  viewBox="0 0 80 80"
                >
                  <defs>
                    <linearGradient
                      id={cometGradId}
                      x1="10%"
                      x2="90%"
                      y1="10%"
                      y2="90%"
                    >
                      <stop
                        className="[stop-color:#1E66E0] dark:[stop-color:#FFF4CC]"
                        offset="0%"
                      />
                      <stop
                        className="[stop-color:#60A5FA] dark:[stop-color:#E2C275]"
                        offset="55%"
                      />
                      <stop
                        className="[stop-color:#E2C275] dark:[stop-color:#38BDF8]"
                        offset="100%"
                      />
                    </linearGradient>
                  </defs>
                  {/* Elliptical Orbit Ring */}
                  <ellipse
                    className="stroke-[#1E66E0]/60 dark:stroke-[#38BDF8]/75"
                    cx="40"
                    cy="40"
                    fill="none"
                    rx="27"
                    ry="10"
                    strokeDasharray="4 3"
                    strokeWidth="2"
                    transform="rotate(-24 40 40)"
                  />
                  {/* 4-Point Faceted Suisei Star */}
                  <path
                    d="M40 8 L46.5 33.5 L72 40 L46.5 46.5 L40 72 L33.5 46.5 L8 40 L33.5 33.5 Z"
                    fill={`url(#${cometGradId})`}
                    stroke="white"
                    strokeOpacity="0.85"
                    strokeWidth="1.5"
                  />
                  {/* Inner Diamond Core */}
                  <circle
                    className="fill-white dark:fill-[#0B1224]"
                    cx="40"
                    cy="40"
                    r="5.5"
                  />
                  {/* Twin Orbiting Sparkles */}
                  <circle
                    className="fill-[#E2C275] dark:fill-[#38BDF8]"
                    cx="63"
                    cy="21"
                    r="3.2"
                  />
                  <circle
                    className="fill-[#1E66E0] dark:fill-[#FFF4CC]"
                    cx="18"
                    cy="59"
                    r="2.4"
                  />
                </svg>
                {/* Pulsing Starlight Aura Shadow */}
                <span className="suisei-halo-pulse absolute bottom-0 left-1/2 h-2.5 w-10 rounded-full bg-[#60A5FA]/55 blur-[3px] dark:bg-[#E2C275]/55" />
              </div>
            </div>
          )}

          {/* 5. Alternating Constellation Milestones */}
          <ol className="relative z-10 space-y-10 py-6 sm:space-y-14 sm:py-8">
            {visibleItems.map((exp, idx) => {
              const isLeftMedallion = idx % 2 === 0;
              const TrackIcon = TRACK_META[exp.track].icon;
              const isHighlighted = highlightedId === exp.id;

              return (
                <li
                  className={cn(
                    "suisei-node relative min-h-[210px] sm:min-h-[250px] scroll-mt-28",
                    isLeftMedallion ? "l" : "r"
                  )}
                  id={`exp-${exp.id}`}
                  key={exp.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                >
                  {/* Star Medallion Anchor (Single left rail < lg; dedicated 41%–59% center corridor on lg+) */}
                  <div
                    className={cn(
                      "absolute top-6 z-20 -translate-x-1/2 sm:top-8",
                      "left-[30px] sm:left-[44px]",
                      isLeftMedallion
                        ? "lg:left-[48.5%]"
                        : "lg:left-[51.5%]"
                    )}
                    ref={(el) => {
                      medallionRefs.current[idx] = el;
                    }}
                  >
                    <div
                      className={cn(
                        "suisei-medallion relative flex size-[50px] items-center justify-center rounded-full border-2 bg-[#fdfbf7] p-1.5 shadow-md sm:size-[62px] lg:size-[72px]",
                        "border-[#1E66E0]/35 dark:border-[#E2C275]/45"
                      )}
                    >
                      {/* Outer Dashed Halo */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-[#1E66E0]/25 dark:border-[#38BDF8]/30"
                      />
                      {/* Top-Right Star Index Badge */}
                      <span className="absolute -top-2 -right-1.5 z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-white/60 bg-[#1E66E0] px-1 font-mono text-[10px] font-semibold text-white shadow-sm tabular-nums dark:border-[#0B1224] dark:bg-[#E2C275] dark:text-[#0B1224]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {/* Bottom-Left 4-Point Glint */}
                      <span
                        aria-hidden="true"
                        className="suisei-twinkle pointer-events-none absolute -bottom-1.5 -left-1 text-[12px] leading-none text-[#B8862D] dark:text-[#38BDF8]"
                      >
                        ✦
                      </span>

                      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full">
                        {exp.logo ? (
                          <Image
                            alt={`${exp.shortOrg} logo`}
                            className="object-contain p-1"
                            fill
                            sizes="72px"
                            src={exp.logo}
                          />
                        ) : (
                          <span className="font-mono text-[13px] font-semibold text-[#101B3A] sm:text-[15px] lg:text-[17px]">
                            {exp.monogram}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Opposite-Column Period Callout Pill on Desktop (strictly outside 41%–59% corridor) */}
                  <div
                    className={cn(
                      "pointer-events-none absolute top-[54px] z-20 hidden lg:flex lg:w-[41%]",
                      isLeftMedallion
                        ? "left-0 justify-end pr-3"
                        : "right-0 justify-start pl-3"
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#1E66E0]/20 bg-white/88 px-3 py-1 font-mono text-[11px] text-[#101B3A] shadow-xs backdrop-blur-sm dark:border-[#E2C275]/25 dark:bg-[#0D1529]/90 dark:text-[#E2C275]">
                      {exp.current && (
                        <span className="size-1.5 rounded-full bg-[#1E66E0] animate-pulse dark:bg-[#38BDF8]" />
                      )}
                      <span>{exp.period}</span>
                    </span>
                  </div>

                  {/* Horizontal Constellation Tether (Bridges medallion <-> active card without entering text) */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute z-10 h-px border-t border-dashed border-[#1E66E0]/28 dark:border-[#E2C275]/28",
                      "top-[49px] left-[58px] w-[14px] sm:top-[63px] sm:left-[79px] sm:w-[17px] lg:w-auto",
                      isLeftMedallion
                        ? "lg:top-[68px] lg:left-[52.8%] lg:right-[41%]"
                        : "lg:top-[68px] lg:left-[41%] lg:right-[52.8%]"
                    )}
                  />

                  {/* Milestone Detail Card (41% width on desktop -> strict clearance from central corridor) */}
                  <div
                    className={cn(
                      "relative z-20 ml-[72px] sm:ml-[96px] lg:ml-0 lg:w-[41%]",
                      isLeftMedallion ? "lg:ml-auto" : "lg:mr-auto"
                    )}
                  >
                    <article
                      className={cn(
                        "suisei-card relative rounded-[18px] border p-5 backdrop-blur-md sm:p-6",
                        "border-[#1E66E0]/18 bg-[var(--suisei-surface)] shadow-[0_14px_36px_-14px_rgba(30,102,224,0.16)]",
                        "dark:border-[#E2C275]/20 dark:shadow-[0_18px_42px_-16px_rgba(0,0,0,0.65)]",
                        isHighlighted &&
                          "ring-2 ring-[#1E66E0] ring-offset-2 ring-offset-page dark:ring-[#E2C275]"
                      )}
                    >
                      {/* Top Meta Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E66E0]/20 bg-[#1E66E0]/8 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#1E66E0] dark:border-[#E2C275]/25 dark:bg-[#E2C275]/10 dark:text-[#E2C275]">
                          <TrackIcon className="size-3" strokeWidth={1.7} />
                          <span>{TRACK_META[exp.track].label}</span>
                        </span>

                        <div className="flex items-center gap-2 font-mono text-[11.5px] text-muted lg:hidden">
                          {exp.current && (
                            <span className="inline-flex items-center gap-1 text-[#1E66E0] dark:text-[#38BDF8]">
                              <span className="size-1.5 rounded-full bg-current animate-pulse" />
                              Current
                            </span>
                          )}
                          <span className="tabular-nums">{exp.period}</span>
                        </div>

                        {exp.current && (
                          <span className="hidden items-center gap-1.5 font-mono text-[11px] text-[#1E66E0] lg:inline-flex dark:text-[#38BDF8]">
                            <span className="size-1.5 rounded-full bg-current animate-pulse" />
                            Active Role
                          </span>
                        )}
                      </div>

                      {/* Title & Organization */}
                      <div className="mt-3 space-y-1">
                        <h3 className="font-serif text-[19px] leading-snug font-medium text-ink sm:text-[21px]">
                          {exp.role}
                        </h3>
                        <p className="text-[13.5px] font-medium text-secondary">
                          {exp.org}
                        </p>
                      </div>

                      {/* Highlight Metric Pill */}
                      {exp.highlightMetric && (
                        <div className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-[8px] border border-[#1E66E0]/16 bg-[#1E66E0]/6 px-2.5 py-1 font-mono text-[11px] text-[#101B3A] dark:border-[#38BDF8]/25 dark:bg-[#38BDF8]/10 dark:text-[#E0F2FE]">
                          <Sparkles className="size-3 shrink-0 text-[#B8862D] dark:text-[#E2C275]" />
                          <span className="truncate sm:whitespace-normal">
                            {exp.highlightMetric}
                          </span>
                        </div>
                      )}

                      {/* Key Bullet Points with Suisei ✦ Star Markers */}
                      <ul className="mt-4 space-y-2.5 border-t border-hairline pt-3.5 text-[13.5px] leading-[1.6] text-secondary">
                        {exp.points.map((pt, pointIdx) => (
                          <li
                            className="relative flex items-start gap-2.5"
                            key={pointIdx}
                          >
                            {pointIdx < exp.points.length - 1 && (
                              <span
                                aria-hidden="true"
                                className="absolute top-4 bottom-[-10px] left-[4.5px] w-px bg-gradient-to-b from-[#1E66E0]/30 to-transparent dark:from-[#E2C275]/35"
                              />
                            )}
                            <span
                              aria-hidden="true"
                              className="relative z-10 mt-0.5 shrink-0 text-[11px] leading-none text-[#1E66E0] dark:text-[#E2C275]"
                            >
                              ✦
                            </span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Floating Desktop Constellation Progress Rail (Visible while section is in view) */}
      <nav
        aria-label="Timeline constellation quick jump"
        className={cn(
          "fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 transition-all duration-300 xl:flex",
          sectionInView && visibleItems.length > 1
            ? "opacity-100 translate-x-0 pointer-events-auto"
            : "opacity-0 translate-x-4 pointer-events-none"
        )}
      >
        <div className="flex flex-col items-center gap-2 rounded-full border border-[#1E66E0]/20 bg-white/80 px-2 py-3 shadow-md backdrop-blur-md dark:border-[#E2C275]/25 dark:bg-[#0D1529]/85">
          {visibleItems.map((exp, idx) => {
            const isActive = idx === activeRailIdx;
            const isPassed = idx < activeRailIdx;
            return (
              <button
                aria-label={`Jump to ${exp.shortOrg}: ${exp.role}`}
                className="group relative flex size-4 items-center justify-center cursor-pointer"
                key={exp.id}
                onClick={() => jumpToMilestone(exp.id)}
                type="button"
              >
                <span className="pointer-events-none absolute right-7 whitespace-nowrap rounded-md border border-[#1E66E0]/20 bg-white/95 px-2 py-0.5 font-mono text-[10.5px] text-[#101B3A] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 dark:border-[#E2C275]/25 dark:bg-[#0B1224]/95 dark:text-[#FFF4CC]">
                  {String(idx + 1).padStart(2, "0")} · {exp.shortOrg}
                </span>
                <span
                  className={cn(
                    "block rounded-full transition-all duration-200",
                    isActive
                      ? "size-2.5 bg-[#1E66E0] shadow-[0_0_10px_rgba(30,102,224,0.85)] dark:bg-[#E2C275] dark:shadow-[0_0_10px_rgba(226,194,117,0.9)]"
                      : isPassed
                        ? "size-1.5 bg-[#60A5FA] dark:bg-[#38BDF8]"
                        : "size-1.5 bg-zinc-300 group-hover:bg-[#1E66E0]/60 dark:bg-zinc-600 dark:group-hover:bg-[#E2C275]/70"
                  )}
                />
              </button>
            );
          })}
        </div>
      </nav>
    </section>
  );
}

export default SuiseiConstellationTimeline;
