"use client";

import { ArrowDownRight, ArrowUpRight, Check, Pause, Play, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * @author: @kokonutui
 * @description: AI Agent Lanes
 * @version: 1.1.0
 * @date: 2026-10-21
 * @license: MIT
 * @website: https://kokonutui.com
 * @github: https://github.com/kokonut-labs/kokonutui
 */

export type ToolKind = "think" | "search" | "read" | "write";
export type AchievementTier = "1st" | "2nd" | "3rd" | "internal";

export interface AgentStep {
  id?: string;
  tool: ToolKind;
  label: string;
  /** Seconds from the start of the run. */
  start: number;
  /** Leave it out while the step is still running. */
  end?: number;
  /** What came back, shown once the step is done. */
  result?: string;
  /** Optional anchor id to jump to a matching section card on the same page. */
  targetId?: string;
  /** Optional route or hash link (e.g. /projects/slug or /profile#award-id). */
  href?: string;
  /** Explicit action CTA text (e.g. "Jump to Role", "Open Case Study"). */
  actionLabel?: string;
  /** Optional placement label (e.g. "1st Place"). */
  placementLabel?: string;
  /** Optional subtitle (e.g. host + competition level). */
  subtitle?: string;
  /** Optional milestone tier styling for milestone lanes. */
  tier?: AchievementTier;
  /** Optional display period label (e.g. "Jan – Jul 2026"). */
  periodLabel?: string;
}

export interface AgentLane {
  id: string;
  name: string;
  steps: AgentStep[];
  /** One line the sub-agent hands back to the lead. */
  summary?: string;
  /** Render bars (default) or tiered achievement milestone pins. */
  kind?: "bars" | "milestones";
  /** Optional footer action inside the lane transcript (e.g. view all honors). */
  footerLink?: { label: string; href: string };
}

export interface AIAgentLanesProps {
  task?: string;
  /** The first lane is the lead; the others are sub-agents it starts. */
  lanes?: AgentLane[];
  /**
   * The lead's final answer. Played back, it types out as the lead's last
   * step runs; live, it shows as you pass it, so stream it straight in.
   */
  answer?: string;
  /**
   * Seconds since the run started, from your own clock. Pass it to draw a
   * run as it happens; leave it out and the lanes play back on their own.
   */
  elapsed?: number;
  className?: string;
  /** Visual variant: default KokonutUI neutral or Hoshimachi Suisei starlight. */
  variant?: "default" | "suisei";
  /** Interval between scrubber axis ticks. */
  tickStep?: number;
  /** Custom formatter for status readout & scrubber aria-valuetext. */
  formatTime?: (s: number) => string;
  /** Custom formatter for scrubber axis tick labels. */
  formatTick?: (t: number) => string;
  /** Custom formatter for tooltip duration / period badge. */
  formatDuration?: (delta: number, step?: AgentStep) => string;
  /** Custom labels for tool kinds (used in legend, tooltips, transcript). */
  toolNames?: Partial<Record<ToolKind, string>>;
  /** Custom status line formatter in the header. */
  statusFormatter?: (state: {
    done: boolean;
    running: number;
    now: number;
    total: number;
  }) => string;
  /** Optional callback triggered by step jump actions in the transcript. */
  onStepAction?: (step: AgentStep, lane: AgentLane) => void;
}

/** A step with its end filled in: an open step ends just after `now`. */
type PlacedStep = AgentStep & { end: number };
type PlacedLane = Omit<AgentLane, "steps"> & { steps: PlacedStep[] };

/** Keeps open steps running: their bar reaches `now`, never past it. */
const OPEN_MARGIN = 0.001;

function placeLanes(lanes: AgentLane[], elapsed?: number): PlacedLane[] {
  return lanes.map((lane) => ({
    ...lane,
    steps: lane.steps.map((step) => ({
      ...step,
      end:
        step.end ??
        (elapsed === undefined ? step.start + 1 : elapsed + OPEN_MARGIN),
    })),
  }));
}

/** A 4×4 Bayer matrix: the order in which pixels switch on as density rises. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** An inline SVG of 1-bit pixels, used as a mask so any background color shows through. */
function pixelMask(
  columns: number,
  rows: number,
  densityAt: (row: number) => number,
  cell: number
): CSSProperties {
  let rects = "";
  for (let y = 0; y < rows; y++) {
    const on = Math.round(densityAt(y) * 16);
    for (let x = 0; x < columns; x++) {
      if (BAYER[(y % 4) * 4 + (x % 4)] < on) {
        rects += `<rect x='${x}' y='${y}' width='1' height='1'/>`;
      }
    }
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${columns}' height='${rows}' shape-rendering='crispEdges'>${rects}</svg>`;
  const image = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const size = `${columns * cell}px ${rows * cell}px`;
  return {
    maskImage: image,
    WebkitMaskImage: image,
    maskSize: size,
    WebkitMaskSize: size,
    maskPosition: "left bottom",
    WebkitMaskPosition: "left bottom",
  };
}

/** Reading is a dithered tint of searching, and thinking is sparse grey/gold. */
const TOOL_DITHER: Partial<Record<ToolKind, CSSProperties>> = {
  think: pixelMask(4, 4, () => 0.375, 2),
  read: pixelMask(4, 4, () => 0.5, 2),
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const LANE_H = 36;
const MILESTONE_LANE_H = 54;
const DEFAULT_TICK = 2;

type TierRow = "top" | "mid" | "bot";

interface IndexedStep {
  step: PlacedStep;
  stepIndex: number;
  key: string;
}

interface MilestoneCluster {
  clusterKey: string;
  row: TierRow;
  yPct: number;
  xValue: number;
  items: IndexedStep[];
}

type HoverTarget =
  | {
      kind: "bar";
      laneIndex: number;
      stepIndex: number;
      step: PlacedStep;
      top: number;
    }
  | {
      kind: "pin";
      laneIndex: number;
      step: PlacedStep;
      top: number;
    }
  | {
      kind: "cluster";
      laneIndex: number;
      steps: PlacedStep[];
      xValue: number;
      top: number;
    };

function getLaneHeight(lane: Pick<AgentLane, "kind">): number {
  return lane.kind === "milestones" ? MILESTONE_LANE_H : LANE_H;
}

function getStepKey(laneId: string, step: AgentStep, stepIndex: number): string {
  return `${laneId}:${step.id ?? `${step.label}-${step.start}-${stepIndex}`}`;
}

function tierRowOf(tier?: AchievementTier): { row: TierRow; yPct: number } {
  if (tier === "1st" || tier === "internal") return { row: "top", yPct: 24 };
  if (tier === "2nd") return { row: "mid", yPct: 52 };
  return { row: "bot", yPct: 80 };
}

function clusterMilestones(
  laneId: string,
  steps: PlacedStep[],
  now: number,
  total: number,
  trackWidth: number
): MilestoneCluster[] {
  const effectiveWidth = Math.max(240, trackWidth || 640);
  const buckets: Record<TierRow, { yPct: number; items: IndexedStep[] }> = {
    top: { yPct: 24, items: [] },
    mid: { yPct: 52, items: [] },
    bot: { yPct: 80, items: [] },
  };

  steps.forEach((step, stepIndex) => {
    if (now < step.start) return;
    const { row } = tierRowOf(step.tier);
    buckets[row].items.push({
      step,
      stepIndex,
      key: getStepKey(laneId, step, stepIndex),
    });
  });

  const clusters: MilestoneCluster[] = [];
  (["top", "mid", "bot"] as const).forEach((row) => {
    const { yPct, items } = buckets[row];
    if (items.length === 0) return;
    items.sort((a, b) => a.step.start - b.step.start);

    let currentGroup: IndexedStep[] = [items[0]];
    for (let i = 1; i < items.length; i++) {
      const prev = currentGroup[currentGroup.length - 1];
      const next = items[i];
      const gapPx = ((next.step.start - prev.step.start) / total) * effectiveWidth;
      if (gapPx < 20) {
        currentGroup.push(next);
      } else {
        const firstStart = currentGroup[0].step.start;
        const lastStart = currentGroup[currentGroup.length - 1].step.start;
        clusters.push({
          clusterKey: `${laneId}:${row}:${currentGroup.map((c) => c.key).join("|")}`,
          row,
          yPct,
          xValue: (firstStart + lastStart) / 2,
          items: currentGroup,
        });
        currentGroup = [next];
      }
    }
    const firstStart = currentGroup[0].step.start;
    const lastStart = currentGroup[currentGroup.length - 1].step.start;
    clusters.push({
      clusterKey: `${laneId}:${row}:${currentGroup.map((c) => c.key).join("|")}`,
      row,
      yPct,
      xValue: (firstStart + lastStart) / 2,
      items: currentGroup,
    });
  });

  return clusters;
}

const TIER_BADGE_META: Record<
  AchievementTier,
  { dotClass: string; pillClass: string; label: string }
> = {
  "1st": {
    dotClass:
      "rounded-full bg-[#C2820A] ring-2 ring-[#FEF3C7] dark:bg-[#F5C451] dark:ring-[#1E1B16] shadow-[0_0_8px_rgba(245,196,81,0.45)]",
    pillClass:
      "bg-[#C2820A] text-white ring-2 ring-[#FEF3C7] dark:bg-[#F5C451] dark:text-[#161513] dark:ring-[#1E1B16]",
    label: "1st Place",
  },
  internal: {
    dotClass:
      "rotate-45 rounded-[2px] bg-[#1E66E0] ring-2 ring-white dark:bg-[#38BDF8] dark:ring-[#0b1120] shadow-[0_0_8px_rgba(30,102,224,0.45)]",
    pillClass:
      "bg-[#1E66E0] text-white ring-2 ring-white dark:bg-[#38BDF8] dark:text-[#0b1120] dark:ring-[#0b1120]",
    label: "IRIS Award",
  },
  "2nd": {
    dotClass:
      "rounded-full bg-[#475569] ring-2 ring-white dark:bg-[#CBD5E1] dark:ring-[#0b1120]",
    pillClass:
      "bg-[#475569] text-white ring-2 ring-white dark:bg-[#CBD5E1] dark:text-[#0b1120] dark:ring-[#0b1120]",
    label: "2nd Place",
  },
  "3rd": {
    dotClass:
      "rounded-full bg-[#B45309] ring-2 ring-[#FFEDD5] dark:bg-[#EA8C55] dark:ring-[#0b1120]",
    pillClass:
      "bg-[#B45309] text-white ring-2 ring-[#FFEDD5] dark:bg-[#EA8C55] dark:text-[#0b1120] dark:ring-[#0b1120]",
    label: "3rd Place",
  },
};

const DEMO_LANES: AgentLane[] = [
  {
    id: "lead",
    name: "Lead",
    steps: [
      {
        tool: "think",
        label: "Split the question",
        start: 0,
        end: 1.4,
        result: "Three parts: getting there, where to meet, and the weather.",
      },
      {
        tool: "write",
        label: "Write the answer",
        start: 10.4,
        end: 13.6,
      },
    ],
  },
  {
    id: "flights",
    name: "Flights",
    summary: "Lisbon and Valencia have the most direct routes",
    steps: [
      {
        tool: "search",
        label: "Direct flights from 11 offices",
        start: 1.6,
        end: 3.3,
        result: "142 routes across 6 cities",
      },
      {
        tool: "read",
        label: "airline route maps",
        start: 3.3,
        end: 5.5,
        result: "Lisbon 10/11, Valencia 9/11, Porto 7/11",
      },
      {
        tool: "think",
        label: "Rank by direct routes",
        start: 5.5,
        end: 6.8,
      },
    ],
  },
  {
    id: "venues",
    name: "Venues",
    summary: "3 venues under €90 a head",
    steps: [
      {
        tool: "search",
        label: "Offsite venues for 30 people",
        start: 1.7,
        end: 2.9,
        result: "24 venues",
      },
      {
        tool: "read",
        label: "Lisbon venue pages",
        start: 2.9,
        end: 4.5,
        result: "Palácio Chiado, LX Factory loft",
      },
      {
        tool: "read",
        label: "Valencia venue pages",
        start: 4.5,
        end: 6.2,
        result: "Veles e Vents",
      },
      {
        tool: "think",
        label: "Compare price per head",
        start: 6.2,
        end: 9.6,
      },
    ],
  },
  {
    id: "weather",
    name: "Weather",
    summary: "18–21°C and little rain in May",
    steps: [
      {
        tool: "search",
        label: "Average May temperature",
        start: 1.8,
        end: 2.8,
        result: "6 cities",
      },
      {
        tool: "read",
        label: "climate tables",
        start: 2.8,
        end: 4.6,
        result: "Lisbon 21°C, Valencia 22°C",
      },
      {
        tool: "think",
        label: "Check rainy days",
        start: 4.6,
        end: 5.4,
      },
    ],
  },
];

const DEMO_ANSWER =
  "Go with Lisbon. Ten of your eleven offices fly there direct, Palácio Chiado fits 30 people at €84 a head, and late May averages 21°C with little rain. Valencia is a close second if you want the beach.";

const DEFAULT_TOOL_STYLE: Record<ToolKind, string> = {
  think: "bg-zinc-500 dark:bg-zinc-400",
  search: "bg-teal-600 dark:bg-teal-500",
  read: "bg-teal-600 dark:bg-teal-500",
  write: "bg-zinc-900 dark:bg-zinc-100",
};

const SUISEI_TOOL_STYLE: Record<ToolKind, string> = {
  search: "bg-[#1E66E0] dark:bg-[#38BDF8]",
  read: "bg-[#2563EB] dark:bg-[#60A5FA]",
  think: "bg-[#B8862D] dark:bg-[#E2C275]",
  write: "bg-[#14234a] dark:bg-[#E2C275]",
};

const DEFAULT_TOOL_NAME: Record<ToolKind, string> = {
  think: "Thinking",
  search: "Search",
  read: "Read",
  write: "Write",
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const defaultFormatTime = (s: number) => `${s.toFixed(1)}s`;

export function AIAgentLanes({
  task = "Where should our 30-person team meet for a May offsite?",
  lanes: lanesProp = DEMO_LANES,
  answer = DEMO_ANSWER,
  elapsed,
  className,
  variant = "default",
  tickStep = DEFAULT_TICK,
  formatTime = defaultFormatTime,
  formatTick,
  formatDuration,
  toolNames: toolNamesOverride,
  statusFormatter,
  onStepAction,
}: AIAgentLanesProps) {
  const reduceMotion = useReducedMotion();
  const isSuisei = variant === "suisei";
  const live = elapsed !== undefined;
  const lanes = useMemo(
    () => placeLanes(lanesProp, elapsed),
    [lanesProp, elapsed]
  );
  const total = Math.max(
    OPEN_MARGIN,
    elapsed ?? 0,
    ...lanes.flatMap((l) => l.steps.map((s) => s.end))
  );
  const [played, setPlayed] = useState(0);
  const [userControlled, setUserControlled] = useState(false);
  const now = live
    ? elapsed
    : reduceMotion && !userControlled
      ? total
      : played;

  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState(lanes[0]?.id ?? "");
  const [focusedStepKey, setFocusedStepKey] = useState<string | null>(null);
  const [focusedCluster, setFocusedCluster] = useState<{
    laneId: string;
    clusterKey: string;
    steps: PlacedStep[];
  } | null>(null);
  const [hover, setHover] = useState<HoverTarget | null>(null);
  const [trackWidth, setTrackWidth] = useState(640);
  const nowRef = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const trackContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    nowRef.current = now;
  }, [now]);

  useEffect(() => {
    const el = trackContainerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry?.contentRect.width) {
        setTrackWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The run plays only while the card is on screen: it starts the first time
  // it scrolls into view and holds its place while scrolled away.
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) {
        setSeen(true);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Start once it's first seen; reduced motion shows the finished run.
  useEffect(() => {
    if (live || reduceMotion || !seen) {
      return;
    }
    const id = setTimeout(() => setPlaying(true), 500);
    return () => clearTimeout(id);
  }, [live, reduceMotion, seen]);

  useEffect(() => {
    if (!(playing && visible) || live) {
      return;
    }
    let frame = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const next = Math.min(total, nowRef.current + (t - last) / 1000);
      last = t;
      nowRef.current = next;
      setPlayed(next);
      if (next >= total) {
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, total, live]);

  const toolStyle = isSuisei ? SUISEI_TOOL_STYLE : DEFAULT_TOOL_STYLE;
  const toolNames = useMemo(
    () => ({ ...DEFAULT_TOOL_NAME, ...toolNamesOverride }),
    [toolNamesOverride]
  );

  const done = now >= total && lanes.every((l) => now >= laneEnd(l));
  const lead = lanes[0];
  const subs = lanes.slice(1);
  const running = subs.filter(
    (l) => now >= (l.steps[0]?.start ?? 0) && now < laneEnd(l)
  ).length;
  const x = (t: number) => `${(t / total) * 100}%`;

  const { laneTops, laneCenters } = useMemo(() => {
    const tops: number[] = [];
    const centers: number[] = [];
    let y = 0;
    for (const lane of lanes) {
      const h = getLaneHeight(lane);
      tops.push(y);
      centers.push(y + h / 2);
      y += h;
    }
    return { laneTops: tops, laneCenters: centers };
  }, [lanes]);

  const statusText = statusFormatter
    ? statusFormatter({ done, running, now, total })
    : statusLine(done, running, now, total, formatTime);

  const toggle = () => {
    setUserControlled(true);
    if (done) {
      nowRef.current = 0;
      setPlayed(0);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  const selectedLane = lanes.find((l) => l.id === selected) ?? lead;

  const focusedStep = useMemo(() => {
    if (!focusedStepKey) return undefined;
    for (let i = 0; i < selectedLane.steps.length; i++) {
      const step = selectedLane.steps[i];
      if (getStepKey(selectedLane.id, step, i) === focusedStepKey) {
        return step;
      }
    }
    return undefined;
  }, [focusedStepKey, selectedLane]);

  const activeCluster =
    focusedCluster && focusedCluster.laneId === selectedLane.id
      ? focusedCluster
      : null;

  const handleStepOrPinClick = (
    lane: PlacedLane,
    step: PlacedStep,
    stepIndex: number
  ) => {
    const key = getStepKey(lane.id, step, stepIndex);
    if (
      focusedStepKey === key &&
      onStepAction &&
      (step.targetId || step.href)
    ) {
      onStepAction(step, lane);
      return;
    }
    setSelected(lane.id);
    setFocusedStepKey(key);
    setFocusedCluster(null);
  };

  return (
    <div
      className={cn(
        "relative w-full rounded-2xl transition-colors duration-200",
        isSuisei
          ? "overflow-hidden bg-[var(--suisei-surface)] backdrop-blur-md ring-1 ring-[#1E66E0]/20 shadow-[0_14px_38px_-14px_rgba(30,102,224,0.18)] dark:ring-[#E2C275]/22 dark:shadow-[0_18px_42px_-16px_rgba(0,0,0,0.65)]"
          : "max-w-2xl bg-white ring-1 ring-black/[0.08] dark:bg-zinc-900 dark:ring-white/10",
        className
      )}
      ref={rootRef}
    >
      {isSuisei && (
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-[#1E66E0]/70 via-[#60A5FA] to-[#B8862D]/80 dark:from-[#E2C275]/80 dark:via-[#38BDF8] dark:to-[#E2C275]/80"
        />
      )}

      <header
        className={cn(
          "flex items-start justify-between gap-4 border-b px-4 py-3.5 sm:px-5",
          isSuisei
            ? "border-[#1E66E0]/12 dark:border-[#E2C275]/15"
            : "border-black/[0.06] dark:border-white/[0.08]"
        )}
      >
        <div className="min-w-0">
          <p
            className={cn(
              "flex items-center gap-1.5 text-[11px]",
              isSuisei
                ? "font-mono text-[#1E66E0] dark:text-[#E2C275]"
                : "text-zinc-500 dark:text-zinc-400"
            )}
          >
            {isSuisei && (
              <span aria-hidden="true" className="text-[11px] leading-none">
                ✦
              </span>
            )}
            <span>{statusText}</span>
          </p>
          <h2
            className={cn(
              "mt-0.5 font-medium leading-snug",
              isSuisei
                ? "font-serif text-[17px] sm:text-[18px] text-ink"
                : "text-sm text-zinc-900 dark:text-zinc-100"
            )}
          >
            {task}
          </h2>
        </div>
        {live ? null : (
          <button
            aria-label={playButtonLabel(done, playing)}
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full ring-1 transition-colors duration-150 focus-visible:outline-hidden focus-visible:ring-2 cursor-pointer",
              isSuisei
                ? "text-[#1E66E0] ring-[#1E66E0]/25 bg-[#1E66E0]/6 hover:bg-[#1E66E0]/14 focus-visible:ring-[#1E66E0]/40 dark:text-[#E2C275] dark:ring-[#E2C275]/30 dark:bg-[#E2C275]/10 dark:hover:bg-[#E2C275]/20 dark:focus-visible:ring-[#E2C275]/45"
                : "text-zinc-600 ring-black/10 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-zinc-900/30 dark:text-zinc-300 dark:ring-white/15 dark:hover:bg-white/[0.07] dark:hover:text-white"
            )}
            onClick={toggle}
            type="button"
          >
            <PlayIcon done={done} playing={playing} />
          </button>
        )}
      </header>

      <div className="px-4 pt-4 sm:px-5">
        <div className="flex">
          <ul className="w-[110px] shrink-0 sm:w-32">
            {lanes.map((lane, i) => (
              <li
                className="flex items-center"
                key={lane.id}
                style={{ height: getLaneHeight(lane) }}
              >
                <LaneLabel
                  active={selected === lane.id}
                  finished={i > 0 && now >= laneEnd(lane)}
                  isSuisei={isSuisei}
                  lane={lane}
                  lead={i === 0}
                  onSelect={() => {
                    setSelected(lane.id);
                    setFocusedStepKey(null);
                    setFocusedCluster(null);
                  }}
                  started={now >= (lane.steps[0]?.start ?? 0)}
                />
              </li>
            ))}
          </ul>

          <div className="relative min-w-0 flex-1" ref={trackContainerRef}>
            <Connectors
              isSuisei={isSuisei}
              laneCenters={laneCenters}
              lead={lead}
              now={now}
              subs={subs}
              total={total}
            />
            {lanes.map((lane, li) => {
              const laneH = getLaneHeight(lane);
              const isMilestones = lane.kind === "milestones";
              const clusters = isMilestones
                ? clusterMilestones(lane.id, lane.steps, now, total, trackWidth)
                : [];

              return (
                <div
                  className={cn(
                    "relative border-b border-dashed last:border-b-0",
                    isSuisei
                      ? "border-[#1E66E0]/12 dark:border-[#E2C275]/12"
                      : "border-black/[0.05] dark:border-white/[0.06]"
                  )}
                  key={lane.id}
                  style={{ height: laneH }}
                >
                  {isMilestones ? (
                    <>
                      {/* Subtle 3-tier horizontal guide threads (1st / 2nd / 3rd) */}
                      {[24, 52, 80].map((pct) => (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 h-px border-t border-dotted border-[#1E66E0]/10 dark:border-[#E2C275]/10"
                          key={pct}
                          style={{ top: `${pct}%` }}
                        />
                      ))}
                      {clusters.map((cluster) => {
                        if (cluster.items.length === 1) {
                          const { step, stepIndex, key } = cluster.items[0];
                          const tier = step.tier ?? "1st";
                          const tierMeta = TIER_BADGE_META[tier];
                          const isFocused = focusedStepKey === key;

                          return (
                            <button
                              aria-label={`${tierMeta.label}: ${step.label}${step.periodLabel ? ` (${step.periodLabel})` : ""}`}
                              className="group absolute -translate-x-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#1E66E0]/60 dark:focus-visible:ring-[#E2C275]/70 cursor-pointer z-10"
                              key={key}
                              onBlur={() => setHover(null)}
                              onClick={() =>
                                handleStepOrPinClick(lane, step, stepIndex)
                              }
                              onFocus={() =>
                                setHover({
                                  kind: "pin",
                                  laneIndex: li,
                                  step,
                                  top:
                                    laneTops[li] +
                                    (cluster.yPct / 100) * laneH -
                                    6,
                                })
                              }
                              onPointerEnter={() =>
                                setHover({
                                  kind: "pin",
                                  laneIndex: li,
                                  step,
                                  top:
                                    laneTops[li] +
                                    (cluster.yPct / 100) * laneH -
                                    6,
                                })
                              }
                              onPointerLeave={() => setHover(null)}
                              style={{
                                left: x(step.start),
                                top: `${cluster.yPct}%`,
                              }}
                              type="button"
                            >
                              <span
                                className={cn(
                                  "block transition-transform duration-150 group-hover:scale-125",
                                  tier === "1st" || tier === "internal"
                                    ? "size-2.5"
                                    : "size-[9px]",
                                  tierMeta.dotClass,
                                  isFocused &&
                                    "scale-135 ring-2 ring-[#1E66E0] ring-offset-1 ring-offset-white dark:ring-[#FFF4CC] dark:ring-offset-[#0b1120]"
                                )}
                              />
                            </button>
                          );
                        }

                        const leadTier: AchievementTier = cluster.items.some(
                          (c) => c.step.tier === "1st"
                        )
                          ? "1st"
                          : (cluster.items[0].step.tier ?? "1st");
                        const tierMeta = TIER_BADGE_META[leadTier];
                        const isClusterFocused =
                          activeCluster?.clusterKey === cluster.clusterKey;

                        return (
                          <button
                            aria-label={`${cluster.items.length} ${tierMeta.label} achievements grouped — click to expand list`}
                            className={cn(
                              "absolute -translate-x-1/2 -translate-y-1/2 inline-flex h-[18px] min-w-[24px] items-center justify-center rounded-full px-1.5 font-mono text-[9.5px] font-semibold tabular-nums shadow-xs transition-transform duration-150 hover:scale-110 focus-visible:outline-hidden focus-visible:ring-2 cursor-pointer z-10",
                              tierMeta.pillClass,
                              isClusterFocused &&
                                "scale-110 ring-2 ring-[#1E66E0] ring-offset-1 dark:ring-[#FFF4CC]"
                            )}
                            key={cluster.clusterKey}
                            onBlur={() => setHover(null)}
                            onClick={() => {
                              setSelected(lane.id);
                              setFocusedStepKey(null);
                              setFocusedCluster({
                                laneId: lane.id,
                                clusterKey: cluster.clusterKey,
                                steps: cluster.items.map((c) => c.step),
                              });
                            }}
                            onFocus={() =>
                              setHover({
                                kind: "cluster",
                                laneIndex: li,
                                steps: cluster.items.map((c) => c.step),
                                xValue: cluster.xValue,
                                top:
                                  laneTops[li] +
                                  (cluster.yPct / 100) * laneH -
                                  8,
                              })
                            }
                            onPointerEnter={() =>
                              setHover({
                                kind: "cluster",
                                laneIndex: li,
                                steps: cluster.items.map((c) => c.step),
                                xValue: cluster.xValue,
                                top:
                                  laneTops[li] +
                                  (cluster.yPct / 100) * laneH -
                                  8,
                              })
                            }
                            onPointerLeave={() => setHover(null)}
                            style={{
                              left: x(cluster.xValue),
                              top: `${cluster.yPct}%`,
                            }}
                            type="button"
                          >
                            ×{cluster.items.length}
                          </button>
                        );
                      })}
                    </>
                  ) : (
                    lane.steps.map((step, si) => {
                      const stepKey = getStepKey(lane.id, step, si);
                      return (
                        <StepBar
                          active={focusedStepKey === stepKey}
                          isSuisei={isSuisei}
                          key={stepKey}
                          left={x(step.start)}
                          now={now}
                          onHover={(on) =>
                            setHover(
                              on
                                ? {
                                    kind: "bar",
                                    laneIndex: li,
                                    stepIndex: si,
                                    step,
                                    top: laneTops[li],
                                  }
                                : null
                            )
                          }
                          onSelect={() => handleStepOrPinClick(lane, step, si)}
                          step={step}
                          toolNames={toolNames}
                          toolStyle={toolStyle}
                          width={x(step.end - step.start)}
                        />
                      );
                    })
                  )}
                </div>
              );
            })}
            {/* Moved with translate, not left, so the playhead skips layout
                on every frame. The full-width layer makes its % the track's,
                and the clip keeps it from widening the page. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -right-px left-0 overflow-hidden"
            >
              <div className="h-full" style={{ translate: `${x(now)} 0` }}>
                {isSuisei ? (
                  <div className="relative h-full w-px bg-gradient-to-b from-[#1E66E0] via-[#60A5FA]/80 to-[#1E66E0]/30 dark:from-[#E2C275] dark:via-[#38BDF8]/80 dark:to-[#E2C275]/30">
                    <span className="absolute -top-1 -left-[4.5px] text-[10px] leading-none text-[#1E66E0] drop-shadow-[0_0_6px_rgba(30,102,224,0.7)] dark:text-[#FFF4CC] dark:drop-shadow-[0_0_8px_rgba(226,194,117,0.9)]">
                      ✦
                    </span>
                  </div>
                ) : (
                  <div className="h-full w-px bg-zinc-900/70 dark:bg-white/70" />
                )}
              </div>
            </div>
            <AnimatePresence>
              {/* A bar scrubbed out of existence never fires pointerleave. */}
              {hover &&
                ((hover.kind === "bar" && now > hover.step.start) ||
                  (hover.kind === "pin" && now >= hover.step.start) ||
                  hover.kind === "cluster") && (
                  <StepTip
                    formatDuration={formatDuration}
                    formatTime={formatTime}
                    hover={hover}
                    isSuisei={isSuisei}
                    key={
                      hover.kind === "bar"
                        ? `bar-${hover.laneIndex}-${hover.stepIndex}`
                        : hover.kind === "pin"
                          ? `pin-${hover.laneIndex}-${hover.step.id ?? hover.step.label}`
                          : `cluster-${hover.laneIndex}-${hover.xValue}`
                    }
                    now={now}
                    toolNames={toolNames}
                    total={total}
                  />
                )}
            </AnimatePresence>
          </div>
        </div>

        <div className={cn("flex items-center", live && "hidden")}>
          <span className="w-[110px] shrink-0 sm:w-32" />
          <Scrubber
            formatTick={formatTick}
            formatTime={formatTime}
            isSuisei={isSuisei}
            now={now}
            onScrub={(t) => {
              nowRef.current = t;
              setUserControlled(true);
              setPlaying(false);
              setPlayed(t);
            }}
            tickStep={tickStep}
            total={total}
          />
        </div>
      </div>

      <Transcript
        answer={answer}
        focusedCluster={activeCluster}
        focusedStep={focusedStep}
        isSuisei={isSuisei}
        lane={selectedLane}
        lead={selectedLane.id === lead.id}
        live={live}
        now={now}
        onClearFocus={() => {
          setFocusedStepKey(null);
          setFocusedCluster(null);
        }}
        onSelectStep={(step, idx) =>
          setFocusedStepKey(getStepKey(selectedLane.id, step, idx))
        }
        onStepAction={onStepAction}
        toolNames={toolNames}
        toolStyle={toolStyle}
      />
    </div>
  );
}

const laneStart = (lane: PlacedLane) =>
  lane.steps.length === 0
    ? 0
    : Math.min(...lane.steps.map((s) => s.start));

const laneEnd = (lane: PlacedLane) =>
  lane.steps.length === 0 ? 0 : Math.max(...lane.steps.map((s) => s.end));

const statusLine = (
  done: boolean,
  running: number,
  now: number,
  total: number,
  formatTime: (s: number) => string
) => {
  if (done) {
    return `Done in ${formatTime(total)}`;
  }
  if (running > 0) {
    return `${running} ${running === 1 ? "agent" : "agents"} working · ${formatTime(now)}`;
  }
  return now === 0 ? "Ready" : `Lead agent · ${formatTime(now)}`;
};

const playButtonLabel = (done: boolean, playing: boolean) => {
  if (done) {
    return "Replay run";
  }
  return playing ? "Pause" : "Play";
};

const FACE =
  "absolute inset-0 size-3.5 transition-[opacity,filter,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none";
const face = (on: boolean) =>
  on ? "scale-100 opacity-100 blur-0" : "scale-[0.3] opacity-0 blur-[3px]";

/** Play, pause and replay stay mounted and crossfade, so the swap reads as one control. */
function PlayIcon({ done, playing }: { done: boolean; playing: boolean }) {
  return (
    <span aria-hidden="true" className="relative size-3.5">
      <Play className={cn(FACE, face(!(done || playing)))} />
      <Pause className={cn(FACE, face(!done && playing))} />
      <RotateCcw className={cn(FACE, face(done))} />
    </span>
  );
}

function LaneLabel({
  lane,
  lead,
  active,
  started,
  finished,
  isSuisei,
  onSelect,
}: {
  lane: PlacedLane;
  lead: boolean;
  active: boolean;
  started: boolean;
  finished: boolean;
  isSuisei: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        "-ml-1.5 flex h-7 max-w-full items-center gap-1.5 rounded-md px-1.5 text-left text-[10.5px] sm:text-[12px] transition-colors duration-150 focus-visible:outline-hidden focus-visible:ring-2 cursor-pointer",
        isSuisei
          ? "focus-visible:ring-[#1E66E0]/40 dark:focus-visible:ring-[#E2C275]/40"
          : "focus-visible:ring-zinc-900/30 dark:focus-visible:ring-white/30",
        active
          ? isSuisei
            ? "bg-[#1E66E0]/10 font-medium text-[#101B3A] dark:bg-[#E2C275]/15 dark:text-[#FFF4CC]"
            : "bg-zinc-100 font-medium text-zinc-900 dark:bg-white/[0.08] dark:text-zinc-100"
          : isSuisei
            ? "text-secondary hover:text-ink"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
        !started && "opacity-50"
      )}
      onClick={onSelect}
      type="button"
    >
      <span className="relative flex size-3.5 shrink-0 items-center justify-center">
        <AnimatePresence initial={false} mode="popLayout">
          {finished ? (
            <motion.span
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "flex size-3.5 items-center justify-center rounded-full",
                isSuisei
                  ? "bg-[#1E66E0] text-white shadow-[0_0_8px_rgba(30,102,224,0.45)] dark:bg-[#E2C275] dark:text-[#0b1120] dark:shadow-[0_0_10px_rgba(226,194,117,0.65)]"
                  : "bg-teal-600 text-white dark:bg-teal-500"
              )}
              initial={{ opacity: 0, scale: 0.5 }}
              key="done"
              transition={{ duration: 0.25, ease: EASE_OUT }}
            >
              <Check className="size-2.5" strokeWidth={3} />
            </motion.span>
          ) : (
            <motion.span
              className={cn(
                "size-2 rounded-full",
                lead
                  ? isSuisei
                    ? "bg-[#1E66E0] dark:bg-[#E2C275]"
                    : "bg-zinc-900 dark:bg-zinc-100"
                  : isSuisei
                    ? "ring-[1.5px] ring-[#1E66E0]/55 ring-inset dark:ring-[#38BDF8]/65"
                    : "ring-[1.5px] ring-zinc-400 ring-inset dark:ring-zinc-500"
              )}
              exit={{ opacity: 0 }}
              key="dot"
            />
          )}
        </AnimatePresence>
      </span>
      <span className="truncate">{lane.name}</span>
    </button>
  );
}

function StepBar({
  step,
  now,
  left,
  width,
  active,
  isSuisei,
  toolNames,
  toolStyle,
  onHover,
  onSelect,
}: {
  step: PlacedStep;
  now: number;
  left: string;
  width: string;
  active?: boolean;
  isSuisei: boolean;
  toolNames: Record<ToolKind, string>;
  toolStyle: Record<ToolKind, string>;
  onHover: (on: boolean) => void;
  onSelect: () => void;
}) {
  const progress = clamp01((now - step.start) / (step.end - step.start));
  if (progress <= 0) {
    return null;
  }
  const style: CSSProperties = { left, width };
  return (
    <button
      aria-label={`${toolNames[step.tool]}: ${step.label}`}
      aria-pressed={active}
      className={cn(
        "absolute top-1/2 h-4 -translate-y-1/2 rounded-[4px] px-px outline-hidden focus-visible:ring-2 cursor-pointer transition-shadow duration-150",
        isSuisei
          ? "focus-visible:ring-[#1E66E0]/50 dark:focus-visible:ring-[#E2C275]/55"
          : "focus-visible:ring-zinc-900/40 dark:focus-visible:ring-white/40",
        active &&
          (isSuisei
            ? "ring-2 ring-[#1E66E0] ring-offset-1 ring-offset-card dark:ring-[#FFF4CC] dark:ring-offset-[#0B1224] z-10"
            : "ring-2 ring-zinc-900 ring-offset-1 dark:ring-white z-10")
      )}
      onBlur={() => onHover(false)}
      onClick={onSelect}
      onFocus={() => onHover(true)}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      style={style}
      type="button"
    >
      <span
        className={cn("block h-full rounded-[3px]", toolStyle[step.tool])}
        // A clip, not a width, keeps the fill off layout and its corners round.
        style={{
          ...TOOL_DITHER[step.tool],
          clipPath: `inset(0 ${(1 - progress) * 100}% 0 0 round 3px)`,
        }}
      />
    </button>
  );
}

function StepTip({
  hover,
  now,
  total,
  isSuisei,
  toolNames,
  formatTime,
  formatDuration,
}: {
  hover: HoverTarget;
  now: number;
  total: number;
  isSuisei: boolean;
  toolNames: Record<ToolKind, string>;
  formatTime: (s: number) => string;
  formatDuration?: (delta: number, step?: AgentStep) => string;
}) {
  if (hover.kind === "cluster") {
    const mid = hover.xValue / total;
    const anchor: CSSProperties =
      mid > 0.55
        ? { right: `${Math.max(0, (1 - hover.xValue / total) * 100)}%` }
        : { left: `${Math.max(0, (hover.xValue / total) * 100)}%` };
    const leadTier = hover.steps[0]?.tier ?? "1st";
    const tierMeta = TIER_BADGE_META[leadTier];
    return (
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "pointer-events-none absolute z-30 w-64 -translate-y-full rounded-lg px-3 py-2 text-[12px] shadow-lg",
          isSuisei
            ? "bg-[#101B3A] text-slate-200 ring-1 ring-[#60A5FA]/35 dark:bg-[#0B1224] dark:ring-[#E2C275]/35"
            : "bg-zinc-900 text-zinc-300 dark:bg-zinc-800 dark:ring-1 dark:ring-white/10"
        )}
        exit={{ opacity: 0, transition: { duration: 0.08 } }}
        initial={{ opacity: 0, y: 3 }}
        style={{ ...anchor, top: hover.top }}
        transition={{ duration: 0.14, ease: EASE_OUT }}
      >
        <p className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
          <span className={isSuisei ? "text-[#93C5FD] dark:text-[#E2C275]" : ""}>
            {tierMeta.label} · Cluster
          </span>
          <span className="font-mono tabular-nums">{hover.steps.length} awards</span>
        </p>
        <ul className="mt-1 space-y-0.5 text-[11.5px] text-white">
          {hover.steps.slice(0, 4).map((s) => (
            <li className="truncate" key={s.id ?? s.label}>
              • {s.label}
              {s.periodLabel ? ` (${s.periodLabel})` : ""}
            </li>
          ))}
          {hover.steps.length > 4 && (
            <li className="text-zinc-400">
              +{hover.steps.length - 4} more…
            </li>
          )}
        </ul>
        <p className="mt-1 font-mono text-[10px] text-zinc-400">
          Click cluster to inspect &amp; open links
        </p>
      </motion.div>
    );
  }

  const step = hover.step;
  const mid =
    hover.kind === "pin"
      ? step.start / total
      : (step.start + step.end) / 2 / total;
  const finished = now >= step.end;
  const anchor: CSSProperties =
    mid > 0.58
      ? {
          right: `${Math.max(
            0,
            (1 - (hover.kind === "pin" ? step.start : step.end) / total) * 100
          )}%`,
        }
      : { left: `${Math.max(0, (step.start / total) * 100)}%` };
  const elapsedDelta = Math.min(now, step.end) - step.start;
  const durationLabel = step.periodLabel
    ? step.periodLabel
    : formatDuration
      ? formatDuration(elapsedDelta, step)
      : formatTime(elapsedDelta);

  const tierMeta = step.tier ? TIER_BADGE_META[step.tier] : undefined;

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "pointer-events-none absolute z-30 w-64 -translate-y-full rounded-lg px-3 py-2 text-[12px] shadow-lg",
        isSuisei
          ? "bg-[#101B3A] text-slate-200 ring-1 ring-[#60A5FA]/35 dark:bg-[#0B1224] dark:ring-[#E2C275]/35"
          : "bg-zinc-900 text-zinc-300 dark:bg-zinc-800 dark:ring-1 dark:ring-white/10"
      )}
      exit={{ opacity: 0, transition: { duration: 0.08 } }}
      initial={{ opacity: 0, y: 3 }}
      style={{ ...anchor, top: hover.top + 4 }}
      transition={{ duration: 0.14, ease: EASE_OUT }}
    >
      <p className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
        <span className={isSuisei ? "text-[#93C5FD] dark:text-[#E2C275]" : ""}>
          {tierMeta ? tierMeta.label : toolNames[step.tool]}
        </span>
        <span className="font-mono tabular-nums">{durationLabel}</span>
      </p>
      <p className="mt-0.5 font-medium text-white">{step.label}</p>
      {step.subtitle && (
        <p className="text-[11px] text-zinc-400">{step.subtitle}</p>
      )}
      {step.result && (
        <p className="mt-1 text-zinc-300/90">
          {finished ? step.result : "In progress…"}
        </p>
      )}
      {(step.targetId || step.href) && (
        <p className="mt-1 font-mono text-[10px] text-[#93C5FD] dark:text-[#E2C275]">
          Click to inspect · Click again to open
        </p>
      )}
    </motion.div>
  );
}

/** Lines from the lead out to each sub-agent, and back when they report. */
function Connectors({
  lead,
  subs,
  laneCenters,
  now,
  total,
  isSuisei,
}: {
  lead: PlacedLane;
  subs: PlacedLane[];
  laneCenters: number[];
  now: number;
  total: number;
  isSuisei: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    // clientWidth on an <svg> reads 0 in some engines; the observed box does not.
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width)
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fork = lead.steps[0]?.end ?? 0;
  const join = lead.steps.at(-1)?.start ?? total;
  const xAt = (t: number) => (t / total) * width;
  const yAt = (laneIndex: number) =>
    laneCenters[laneIndex] ?? laneIndex * LANE_H + LANE_H / 2;
  const reach = (from: number, to: number) => {
    if (to <= from) return now >= from ? 1 : 0;
    return clamp01((now - from) / (to - from));
  };
  const top = yAt(0);
  const fx = xAt(fork);
  const jx = xAt(join);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      ref={ref}
    >
      {width > 0 && (
        <>
          {/* The lead waits on its sub-agents between handing off and writing. */}
          <line
            className={
              isSuisei
                ? "stroke-[#1E66E0]/35 dark:stroke-[#E2C275]/40"
                : "stroke-zinc-300 dark:stroke-zinc-600"
            }
            strokeDasharray="2 3"
            x1={fx}
            x2={xAt(Math.min(Math.max(now, fork), join))}
            y1={top}
            y2={top}
          />
          {subs.map((lane, i) => {
            const y = yAt(i + 1);
            const firstStart = laneStart(lane);
            const sx = xAt(firstStart);
            const ex = xAt(laneEnd(lane));
            const outSpan = Math.max(0, sx - fx);
            const c1x = fx + Math.max(6, Math.min(28, outSpan * 0.45));
            const c2x = fx + Math.max(2, Math.min(18, outSpan * 0.25));
            const out = `M ${fx} ${top} C ${c1x} ${top} ${c2x} ${y} ${sx} ${y}`;
            const backSpan = Math.max(0, jx - ex);
            const b1x = jx - Math.max(12, Math.min(24, backSpan * 0.5));
            const b2x = jx - Math.max(8, Math.min(16, backSpan * 0.3));
            const back = `M ${ex} ${y} C ${b1x} ${y} ${b2x} ${top} ${jx} ${top}`;
            const outEnd = Math.max(fork + 0.2, Math.min(firstStart, fork + 1.2));
            return (
              <g
                className={
                  isSuisei
                    ? "fill-none stroke-[#1E66E0]/45 dark:stroke-[#38BDF8]/50"
                    : "fill-none stroke-zinc-400 dark:stroke-zinc-500"
                }
                key={lane.id}
              >
                <path
                  d={out}
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1 - reach(fork, outEnd)}
                />
                <path
                  d={back}
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1 - reach(join - 0.35, join)}
                />
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
}

function Scrubber({
  now,
  total,
  tickStep,
  isSuisei,
  formatTime,
  formatTick,
  onScrub,
}: {
  now: number;
  total: number;
  tickStep: number;
  isSuisei: boolean;
  formatTime: (s: number) => string;
  formatTick?: (t: number) => string;
  onScrub: (t: number) => void;
}) {
  const ticks = Array.from(
    { length: Math.floor(total / tickStep) + 1 },
    (_, i) => i * tickStep
  );
  return (
    <div className="relative min-w-0 flex-1 pt-1 pb-3">
      <div className="relative h-4 text-[10px] text-zinc-400 tabular-nums dark:text-zinc-500">
        {ticks.map((t, idx) => (
          <span
            className={cn(
              "absolute -translate-x-1/2 whitespace-nowrap font-mono first:translate-x-0 last:-translate-x-full",
              ticks.length > 5 &&
                idx % 2 === 1 &&
                idx !== ticks.length - 1 &&
                "hidden sm:inline"
            )}
            key={t}
            style={{ left: `${(t / total) * 100}%` }}
          >
            {formatTick ? formatTick(t) : `${t}s`}
          </span>
        ))}
      </div>
      <input
        aria-label="Run time"
        aria-valuetext={formatTime(now)}
        className="peer absolute inset-x-0 -top-1 h-6 w-full cursor-ew-resize opacity-0"
        max={total}
        min={0}
        onChange={(e) => onScrub(Number(e.target.value))}
        step={0.1}
        type="range"
        value={now}
      />
      {/* The range input is invisible, so its focus ring lives on the knob. */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-[3px] h-[7px] w-[7px] -translate-x-1/2 rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2",
          isSuisei
            ? "bg-[#1E66E0] shadow-[0_0_8px_rgba(30,102,224,0.65)] peer-focus-visible:ring-[#1E66E0]/45 peer-focus-visible:ring-offset-page dark:bg-[#E2C275] dark:shadow-[0_0_10px_rgba(226,194,117,0.8)] dark:peer-focus-visible:ring-[#E2C275]/50"
            : "bg-zinc-900 peer-focus-visible:ring-zinc-900/30 peer-focus-visible:ring-offset-white dark:bg-white dark:peer-focus-visible:ring-white/40 dark:peer-focus-visible:ring-offset-zinc-900"
        )}
        style={{ left: `${(now / total) * 100}%` }}
      />
    </div>
  );
}

function Legend({
  toolNames,
  toolStyle,
}: {
  toolNames: Record<ToolKind, string>;
  toolStyle: Record<ToolKind, string>;
}) {
  return (
    <ul className="hidden shrink-0 items-center gap-3 text-[10px] text-zinc-500 sm:flex dark:text-zinc-400">
      {(["search", "read", "think", "write"] as const).map((tool) => (
        <li className="flex items-center gap-1" key={tool}>
          <span
            className={cn("h-2 w-3 rounded-[2px]", toolStyle[tool])}
            style={TOOL_DITHER[tool]}
          />
          {toolNames[tool]}
        </li>
      ))}
    </ul>
  );
}

/** How much of the answer shows: all of it live, typed out in playback. */
function writtenAnswer(
  answer: string,
  writing: PlacedStep | undefined,
  now: number,
  live: boolean
) {
  if (!writing || now < writing.start) {
    return "";
  }
  if (live) {
    return answer;
  }
  const share = clamp01((now - writing.start) / (writing.end - writing.start));
  return answer.slice(0, Math.round(answer.length * share));
}

function ActionCtaButton({
  step,
  lane,
  isSuisei,
  onStepAction,
}: {
  step: AgentStep;
  lane: AgentLane;
  isSuisei: boolean;
  onStepAction: (step: AgentStep, lane: AgentLane) => void;
}) {
  const isRoute = Boolean(step.href);
  const label = step.actionLabel ?? (isRoute ? "Open" : "Jump");
  return (
    <button
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 font-mono text-[10.5px] font-medium transition-colors cursor-pointer",
        isSuisei
          ? "bg-[#1E66E0]/10 text-[#1E66E0] hover:bg-[#1E66E0]/18 dark:bg-[#E2C275]/15 dark:text-[#E2C275] dark:hover:bg-[#E2C275]/25"
          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
      )}
      onClick={() => onStepAction(step, lane)}
      type="button"
    >
      <span>{label}</span>
      {isRoute ? (
        <ArrowUpRight className="size-3" />
      ) : (
        <ArrowDownRight className="size-3" />
      )}
    </button>
  );
}

function Transcript({
  lane,
  lead,
  now,
  answer,
  live,
  isSuisei,
  toolNames,
  toolStyle,
  focusedStep,
  focusedCluster,
  onClearFocus,
  onSelectStep,
  onStepAction,
}: {
  lane: PlacedLane;
  lead: boolean;
  now: number;
  answer: string;
  live: boolean;
  isSuisei: boolean;
  toolNames: Record<ToolKind, string>;
  toolStyle: Record<ToolKind, string>;
  focusedStep?: PlacedStep;
  focusedCluster: {
    laneId: string;
    clusterKey: string;
    steps: PlacedStep[];
  } | null;
  onClearFocus: () => void;
  onSelectStep: (step: PlacedStep, stepIndex: number) => void;
  onStepAction?: (step: AgentStep, lane: AgentLane) => void;
}) {
  const steps = lane.steps.filter((s) => now >= s.start);
  const writing = lead && !focusedStep && !focusedCluster ? lane.steps.at(-1) : undefined;
  const written = writtenAnswer(answer, writing, now, live);
  const isMilestones = lane.kind === "milestones";

  const tierCounts = useMemo(() => {
    if (!isMilestones) return null;
    return {
      "1st": steps.filter((s) => s.tier === "1st").length,
      "2nd": steps.filter((s) => s.tier === "2nd").length,
      "3rd": steps.filter((s) => s.tier === "3rd").length,
      internal: steps.filter((s) => s.tier === "internal").length,
    };
  }, [isMilestones, steps]);

  return (
    <div
      className={cn(
        "min-h-[156px] border-t px-4 py-3.5 sm:px-5",
        isSuisei
          ? "border-[#1E66E0]/12 dark:border-[#E2C275]/15"
          : "border-black/[0.06] dark:border-white/[0.08]"
      )}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
          <span className={isSuisei ? "font-medium text-ink" : ""}>
            {lane.name}
          </span>
          {lane.summary && now >= laneEnd(lane) && (
            <span
              className={
                isSuisei
                  ? "text-[#1E66E0] dark:text-[#E2C275]"
                  : "text-zinc-900 dark:text-zinc-100"
              }
            >
              {" "}
              · {lane.summary}
            </span>
          )}
        </p>
        {isMilestones ? (
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-muted">
            {(["1st", "2nd", "3rd", "internal"] as const).map((tier) => (
              <span className="inline-flex items-center gap-1" key={tier}>
                <span className={cn("inline-block size-2", TIER_BADGE_META[tier].dotClass)} />
                <span>
                  {tier === "internal" ? "IRIS" : tier}
                  {tierCounts ? ` (${tierCounts[tier]})` : ""}
                </span>
              </span>
            ))}
          </div>
        ) : (
          <Legend toolNames={toolNames} toolStyle={toolStyle} />
        )}
      </div>

      {focusedCluster ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-mono text-secondary">
              Clustered achievements ({focusedCluster.steps.length}) · click any item to open
            </span>
            <button
              className="font-mono text-[11px] text-accent hover:underline cursor-pointer"
              onClick={onClearFocus}
              type="button"
            >
              ← Back to all awards
            </button>
          </div>
          <ol className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {focusedCluster.steps.map((step) => {
              const tier = step.tier ?? "1st";
              const tierMeta = TIER_BADGE_META[tier];
              return (
                <li
                  className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-hairline bg-card/60 px-3 py-2 text-[12px]"
                  key={step.id ?? `${step.label}-${step.start}`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <span
                      className={cn("mt-1.5 inline-block size-2 shrink-0", tierMeta.dotClass)}
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-ink">
                        {step.placementLabel && (
                          <span className="mr-1.5 font-mono text-[11px] text-accent">
                            {step.placementLabel} ·
                          </span>
                        )}
                        {step.label}
                        {step.periodLabel && (
                          <span className="ml-1.5 font-mono text-[11px] text-muted">
                            ({step.periodLabel})
                          </span>
                        )}
                      </p>
                      {step.subtitle && (
                        <p className="text-[11px] text-muted">{step.subtitle}</p>
                      )}
                      {step.result && (
                        <p className="mt-0.5 text-[11.5px] text-secondary">{step.result}</p>
                      )}
                    </div>
                  </div>
                  {(step.targetId || step.href) && onStepAction && (
                    <ActionCtaButton
                      isSuisei={isSuisei}
                      lane={lane}
                      onStepAction={onStepAction}
                      step={step}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      ) : focusedStep ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-[#1E66E0]/25 bg-[#1E66E0]/[0.04] p-3.5 dark:border-[#E2C275]/25 dark:bg-[#E2C275]/[0.06]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  {focusedStep.tier ? (
                    <span className="inline-flex items-center gap-1.5 text-accent font-medium">
                      <span
                        className={cn(
                          "inline-block size-2",
                          TIER_BADGE_META[focusedStep.tier].dotClass
                        )}
                      />
                      <span>{focusedStep.placementLabel ?? TIER_BADGE_META[focusedStep.tier].label}</span>
                    </span>
                  ) : (
                    <span className="text-[#1E66E0] dark:text-[#E2C275]">
                      {toolNames[focusedStep.tool]}
                    </span>
                  )}
                  {focusedStep.periodLabel && (
                    <span className="text-muted">· {focusedStep.periodLabel}</span>
                  )}
                </div>
                <p className="text-[14px] font-medium text-ink">
                  {focusedStep.label}
                </p>
                {focusedStep.subtitle && (
                  <p className="text-[12px] text-muted">{focusedStep.subtitle}</p>
                )}
                {focusedStep.result && (
                  <p className="text-[12.5px] text-secondary">
                    {now >= focusedStep.end ? focusedStep.result : "In progress…"}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                {(focusedStep.targetId || focusedStep.href) && onStepAction && (
                  <ActionCtaButton
                    isSuisei={isSuisei}
                    lane={lane}
                    onStepAction={onStepAction}
                    step={focusedStep}
                  />
                )}
                <button
                  className="font-mono text-[10.5px] text-muted hover:text-ink cursor-pointer"
                  onClick={onClearFocus}
                  type="button"
                >
                  {lead ? "← Back to synthesis" : "Show all in lane"}
                </button>
              </div>
            </div>
            {(focusedStep.targetId || focusedStep.href) && (
              <p className="mt-2 border-t border-hairline pt-1.5 font-mono text-[10.5px] text-muted">
                Tip: click this highlighted {isMilestones ? "pin" : "bar"} a second time or press{" "}
                {focusedStep.actionLabel ?? "Open"} to navigate directly.
              </p>
            )}
          </div>

          {!lead && steps.length > 1 && (
            <ol className="space-y-1 max-h-[160px] overflow-y-auto pr-1">
              {steps.map((step, idx) => {
                const isSame =
                  (step.id && focusedStep.id && step.id === focusedStep.id) ||
                  (step.label === focusedStep.label && step.start === focusedStep.start);
                if (isSame) return null;
                return (
                  <li
                    className="flex flex-wrap items-baseline justify-between gap-2 text-[11.5px] text-muted"
                    key={step.id ?? `${step.label}-${step.start}`}
                  >
                    <button
                      className="min-w-0 flex-1 truncate text-left hover:text-ink cursor-pointer"
                      onClick={() => onSelectStep(step, idx)}
                      type="button"
                    >
                      · {step.label}
                      {step.periodLabel ? ` (${step.periodLabel})` : ""}
                    </button>
                    {(step.targetId || step.href) && onStepAction && (
                      <ActionCtaButton
                        isSuisei={isSuisei}
                        lane={lane}
                        onStepAction={onStepAction}
                        step={step}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      ) : written ? (
        <p
          className={cn(
            "text-[13px] leading-relaxed",
            isSuisei ? "text-ink" : "text-zinc-800 dark:text-zinc-200"
          )}
        >
          {written}
          {now < (writing?.end ?? 0) && (
            <span
              className={cn(
                "ml-0.5 inline-block h-3 w-1.5 translate-y-[2px] rounded-[2px]",
                isSuisei
                  ? "bg-[#1E66E0] dark:bg-[#E2C275]"
                  : "bg-zinc-800 dark:bg-zinc-200"
              )}
            />
          )}
        </p>
      ) : (
        <div className="space-y-2.5">
          <ol
            className={cn(
              "space-y-1.5",
              isMilestones && "max-h-[210px] overflow-y-auto pr-1"
            )}
          >
            {steps.length === 0 && (
              <li className="text-[12px] text-zinc-400 dark:text-zinc-500">
                Not started yet
              </li>
            )}
            {steps.map((step, idx) => {
              const finished = now >= step.end;
              const tierMeta = step.tier ? TIER_BADGE_META[step.tier] : undefined;
              return (
                <li
                  className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 text-[12px]"
                  key={step.id ?? `${step.label}-${step.start}`}
                >
                  <div className="flex min-w-0 flex-1 items-baseline gap-2">
                    <span
                      className={cn(
                        "mt-px size-1.5 shrink-0 translate-y-[-1px]",
                        tierMeta
                          ? tierMeta.dotClass
                          : cn(
                              "rounded-full",
                              finished
                                ? isSuisei
                                  ? "bg-[#1E66E0]/45 dark:bg-[#E2C275]/55"
                                  : "bg-zinc-300 dark:bg-zinc-600"
                                : isSuisei
                                  ? "animate-pulse bg-[#1E66E0] motion-reduce:animate-none dark:bg-[#38BDF8]"
                                  : "animate-pulse bg-teal-600 motion-reduce:animate-none dark:bg-teal-400"
                            )
                      )}
                    />
                    <span className="w-20 shrink-0 truncate font-mono text-[11px] text-muted">
                      {step.placementLabel ?? toolNames[step.tool]}
                    </span>
                    <button
                      className={cn(
                        "min-w-0 text-left cursor-pointer hover:underline",
                        isSuisei
                          ? "text-ink"
                          : "text-zinc-700 dark:text-zinc-300"
                      )}
                      onClick={() => onSelectStep(step, idx)}
                      type="button"
                    >
                      {step.label}
                      {step.periodLabel && (
                        <span className="ml-1.5 font-mono text-[11px] text-muted">
                          ({step.periodLabel})
                        </span>
                      )}
                      {finished && step.result && (
                        <span className="text-secondary"> → {step.result}</span>
                      )}
                    </button>
                  </div>
                  {(step.targetId || step.href) && onStepAction && (
                    <ActionCtaButton
                      isSuisei={isSuisei}
                      lane={lane}
                      onStepAction={onStepAction}
                      step={step}
                    />
                  )}
                </li>
              );
            })}
          </ol>

          {lane.footerLink && onStepAction && (
            <div className="flex justify-end border-t border-hairline pt-2">
              <button
                className="inline-flex items-center gap-1 font-mono text-[11.5px] text-accent hover:underline cursor-pointer"
                onClick={() =>
                  onStepAction(
                    {
                      tool: "write",
                      label: lane.footerLink!.label,
                      start: 0,
                      href: lane.footerLink!.href,
                    },
                    lane
                  )
                }
                type="button"
              >
                <span>{lane.footerLink.label}</span>
                <ArrowUpRight className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AIAgentLanes;
