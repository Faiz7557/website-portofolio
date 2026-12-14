"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Pause,
  Play,
} from "lucide-react";
import FlagshipInteractiveStage from "@/components/projects/FlagshipInteractiveStage";
import { SuiseiStarMark } from "@/components/ui/suisei-star-mark";
import { TechLogoGroup } from "@/components/ui/tech-logo";
import { cn } from "@/lib/utils";
import type { Project, ProjectCategory } from "@/data/types";

export interface IndexListCarouselProps {
  projects: Project[];
  label?: string;
  mode?: "full" | "compact";
  /** Render category filter pills above the index + preview stage. */
  showCategoryFilter?: boolean;
  /** Group rows by category order with section dividers when viewing "All". */
  groupByCategory?: boolean;
  /** ms per row; 0 turns autoplay off. Default 6000. */
  autoplay?: number;
  onChange?: (index: number) => void;
  className?: string;
  ariaLabel?: string;
}

const CATEGORY_ORDER: ProjectCategory[] = [
  "Industry & Thesis",
  "Competition",
  "Teaching",
  "Tooling",
  "Academic",
];

export function wrap(i: number, n: number): number {
  return n ? ((i % n) + n) % n : 0;
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/**
 * Wipe layer state for each slide:
 * - "on": active slide wiping in on top
 * - "was": previous slide resting underneath during transition
 * - "after": queued further down the index (clipped on the right)
 * - "before": queued further up the index (clipped on the left)
 */
export function layerOf(
  i: number,
  active: number,
  previous: number
): "on" | "was" | "after" | "before" {
  return i === active
    ? "on"
    : i === previous
      ? "was"
      : i > active
        ? "after"
        : "before";
}

const INDEX_LIST_CSS = `
.il-pane-slide {
  position: absolute;
  inset: 0;
  visibility: hidden;
  transform: scale(1.045);
}
.il-pane-slide[data-l="on"] {
  visibility: visible;
  z-index: 2;
  clip-path: inset(0 0 0 0);
  transform: none;
  transition:
    clip-path 0.8s cubic-bezier(0.7, 0, 0.2, 1),
    transform 1.15s cubic-bezier(0.22, 1, 0.36, 1);
}
.il-pane-slide[data-l="was"] {
  visibility: visible;
  z-index: 1;
  transform: none;
}
.il-pane-slide[data-l="after"] {
  clip-path: inset(0 0 0 100%);
}
.il-pane-slide[data-l="before"] {
  clip-path: inset(0 100% 0 0);
}
.il-more {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.il-row[data-on="1"] .il-more {
  grid-template-rows: 1fr;
}
.il-more-inner {
  overflow: hidden;
}
@media (prefers-reduced-motion: reduce) {
  .il-pane-slide,
  .il-pane-slide[data-l="on"] {
    transition: none !important;
    transform: none !important;
  }
  .il-more {
    transition: none !important;
  }
}
`;

export function IndexListCarousel({
  projects,
  label = "Index",
  mode = "full",
  showCategoryFilter = false,
  groupByCategory = false,
  autoplay = 6000,
  onChange,
  className,
  ariaLabel = "Flagship projects carousel",
}: IndexListCarouselProps) {
  const orderedProjects = React.useMemo(() => {
    if (!groupByCategory) return projects;
    const rank = (cat: ProjectCategory) => {
      const idx = CATEGORY_ORDER.indexOf(cat);
      return idx === -1 ? 99 : idx;
    };
    return projects
      .map((project, originalIdx) => ({ project, originalIdx }))
      .sort((a, b) => {
        const ra = rank(a.project.category);
        const rb = rank(b.project.category);
        if (ra !== rb) return ra - rb;
        return a.originalIdx - b.originalIdx;
      })
      .map((entry) => entry.project);
  }, [projects, groupByCategory]);

  const categoryOptions = React.useMemo(() => {
    const counts = new Map<ProjectCategory, number>();
    for (const p of orderedProjects) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return CATEGORY_ORDER.filter((cat) => (counts.get(cat) ?? 0) > 0).map(
      (cat) => ({
        category: cat,
        count: counts.get(cat) ?? 0,
      })
    );
  }, [orderedProjects]);

  const [activeCategory, setActiveCategory] = React.useState<
    "All" | ProjectCategory
  >("All");

  const visibleProjects = React.useMemo(() => {
    if (activeCategory === "All") return orderedProjects;
    return orderedProjects.filter((p) => p.category === activeCategory);
  }, [orderedProjects, activeCategory]);

  const groupedSections = React.useMemo(() => {
    const showHeaders = groupByCategory && activeCategory === "All";
    if (!showHeaders) {
      return [
        {
          category: null as ProjectCategory | null,
          items: visibleProjects.map((project, flatIndex) => ({
            project,
            flatIndex,
          })),
        },
      ];
    }

    const sections: {
      category: ProjectCategory | null;
      items: { project: Project; flatIndex: number }[];
    }[] = [];

    visibleProjects.forEach((project, flatIndex) => {
      const last = sections[sections.length - 1];
      if (last && last.category === project.category) {
        last.items.push({ project, flatIndex });
      } else {
        sections.push({
          category: project.category,
          items: [{ project, flatIndex }],
        });
      }
    });

    return sections;
  }, [visibleProjects, groupByCategory, activeCategory]);

  const n = visibleProjects.length;
  const [state, setState] = React.useState({ active: 0, previous: -1 });
  const [isPaused, setIsPaused] = React.useState(false);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const pointerInside = React.useRef(false);
  const focusInside = React.useRef(false);
  const stageHold = React.useRef(false);
  const lastTouch = React.useRef(0);

  const handleHoldAutoplay = React.useCallback((hold: boolean) => {
    stageHold.current = hold;
  }, []);

  const active = wrap(state.active, n);
  const previous =
    state.previous >= 0 && state.previous < n ? state.previous : -1;

  const show = React.useCallback(
    (nextIndex: number) => {
      const target = wrap(nextIndex, n);
      setState((s) =>
        s.active === target ? s : { active: target, previous: s.active }
      );
    },
    [n]
  );

  React.useEffect(() => {
    onChange?.(active);
  }, [active, onChange]);

  React.useEffect(() => {
    if (!autoplay || n < 2 || isPaused) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const root = rootRef.current;
    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.08 }
    );
    if (root) io.observe(root);

    const timer = window.setInterval(() => {
      if (
        !isVisible ||
        document.hidden ||
        pointerInside.current ||
        focusInside.current ||
        stageHold.current ||
        performance.now() - lastTouch.current < autoplay
      ) {
        return;
      }
      setState((s) => ({
        active: wrap(s.active + 1, n),
        previous: s.active,
      }));
    }, autoplay);

    return () => {
      window.clearInterval(timer);
      io.disconnect();
    };
  }, [autoplay, isPaused, n]);

  const touch = React.useCallback(() => {
    lastTouch.current = performance.now();
  }, []);

  const handleCategorySelect = (cat: "All" | ProjectCategory) => {
    touch();
    setActiveCategory(cat);
    setState({ active: 0, previous: -1 });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    let delta = 0;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") delta = 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") delta = -1;
    else return;

    e.preventDefault();
    touch();
    show(active + delta);
  };

  if (n === 0) return null;

  const current = visibleProjects[active];
  const isCompact = mode === "compact";

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") pointerInside.current = true;
      }}
      onPointerLeave={() => {
        pointerInside.current = false;
      }}
      onFocusCapture={() => {
        focusInside.current = true;
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          focusInside.current = false;
        }
      }}
      className={cn(
        "relative w-full min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-page rounded-[16px]",
        className
      )}
    >
      <style>{INDEX_LIST_CSS}</style>

      {/* Category Filter Pills (placed above the split grid for clean desktop/mobile alignment) */}
      {showCategoryFilter && categoryOptions.length > 1 && (
        <div
          role="group"
          aria-label="Filter flagship projects by category"
          className="mb-5 flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={activeCategory === "All"}
            onClick={() => handleCategorySelect("All")}
            className={cn(
              "h-8 px-3 rounded-[7px] text-[12.5px] inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer",
              activeCategory === "All"
                ? "bg-ink text-page font-medium"
                : "bg-card border border-hairline text-secondary hover:text-ink hover:bg-raised"
            )}
          >
            <span>All</span>
            <span
              className={cn(
                "font-mono text-[11px] tabular-nums",
                activeCategory === "All" ? "text-page/75" : "text-muted"
              )}
            >
              {orderedProjects.length}
            </span>
          </button>

          {categoryOptions.map(({ category, count }) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleCategorySelect(category)}
                className={cn(
                  "h-8 px-3 rounded-[7px] text-[12.5px] inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer",
                  isSelected
                    ? "bg-ink text-page font-medium"
                    : "bg-card border border-hairline text-secondary hover:text-ink hover:bg-raised"
                )}
              >
                <span>{category}</span>
                <span
                  className={cn(
                    "font-mono text-[11px] tabular-nums",
                    isSelected ? "text-page/75" : "text-muted"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,43%)_1fr] lg:items-start gap-8 xl:gap-12">
        {/* Typographic Index Column (second on mobile, left on desktop) */}
        <div className="order-2 lg:order-1 min-w-0">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-hairline">
            <div className="flex items-center gap-2.5 font-mono text-[11.5px] text-muted">
              <span>{label}</span>
              <span className="text-strong">/</span>
              <span className="tabular-nums text-ink font-medium">
                {pad2(active + 1)} of {pad2(n)}
              </span>
            </div>

            {autoplay > 0 && n > 1 && (
              <button
                type="button"
                onClick={() => {
                  touch();
                  setIsPaused((p) => !p);
                }}
                aria-pressed={isPaused}
                aria-label={
                  isPaused ? "Resume carousel autoplay" : "Pause carousel autoplay"
                }
                className="h-7 px-2.5 rounded-[6px] bg-card border border-hairline hover:border-strong text-[11px] font-mono text-secondary hover:text-ink inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
              >
                {isPaused ? (
                  <>
                    <Play size={11} strokeWidth={1.7} />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause size={11} strokeWidth={1.7} />
                    <span>Auto</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="border-b border-hairline">
            {groupedSections.map((section) => (
              <div key={section.category ?? "flat"}>
                {section.category && (
                  <div className="flex items-center justify-between px-2.5 py-1.5 bg-raised/55 border-b border-hairline font-mono text-[11px] text-muted">
                    <span>{section.category}</span>
                    <span className="tabular-nums">
                      {pad2(section.items.length)}
                    </span>
                  </div>
                )}

                <div className="divide-y divide-hairline">
                  {section.items.map(({ project, flatIndex }) => {
                    const isActive = flatIndex === active;
                    const displayTitle = project.shortTitle ?? project.title;

                    return (
                      <div
                        key={project.slug}
                        data-on={isActive ? "1" : "0"}
                        className={cn(
                          "il-row relative transition-[padding,border-color,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          isActive
                            ? "pl-3.5 border-l-2 border-l-accent bg-card/60"
                            : "pl-0 border-l-2 border-l-transparent hover:bg-raised/40"
                        )}
                      >
                        <button
                          type="button"
                          aria-current={isActive ? "true" : undefined}
                          onPointerEnter={(e) => {
                            if (e.pointerType === "mouse") show(flatIndex);
                          }}
                          onFocus={() => show(flatIndex)}
                          onClick={() => {
                            touch();
                            show(flatIndex);
                          }}
                          className={cn(
                            "w-full text-left flex items-baseline justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                            isCompact ? "py-3 pr-2" : "py-2 pr-2"
                          )}
                        >
                          <div className="flex items-baseline gap-3 min-w-0 flex-1">
                            <span
                              className={cn(
                                "font-mono text-[11px] tabular-nums shrink-0 transition-colors duration-200",
                                isActive
                                  ? "text-accent font-medium"
                                  : "text-muted"
                              )}
                            >
                              {pad2(flatIndex + 1)}
                            </span>
                            <span
                              className={cn(
                                "font-display tracking-[-0.015em] leading-[1.2] transition-colors duration-200 truncate",
                                isCompact
                                  ? "text-[21px] xl:text-[25px]"
                                  : "text-[17.5px] xl:text-[20px]",
                                isActive
                                  ? "text-ink font-medium"
                                  : "text-secondary/75 hover:text-ink"
                              )}
                            >
                              {displayTitle}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {project.award && (
                              <span
                                title={`${project.award.placement} · ${project.award.event}`}
                                className={cn(
                                  "text-accent transition-opacity",
                                  isActive ? "opacity-100" : "opacity-75"
                                )}
                              >
                                <SuiseiStarMark size={9} />
                              </span>
                            )}
                            <span className="font-mono text-[11px] text-muted tabular-nums">
                              {project.year}
                            </span>
                          </div>
                        </button>

                        <div className="il-more">
                          <div className="il-more-inner">
                            <div className="pl-[26px] pr-2 pb-2.5 pt-0.5 space-y-1.5">
                              <p className="text-[12.5px] leading-[1.45] text-secondary line-clamp-2">
                                {project.subtitle}
                              </p>
                              <div className="flex flex-wrap items-center gap-3">
                                <Link
                                  href={`/projects/${project.slug}`}
                                  tabIndex={isActive ? 0 : -1}
                                  className="inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:underline"
                                >
                                  <span>Open case study</span>
                                  <ArrowRight size={12} strokeWidth={1.7} />
                                </Link>
                                {project.award && (
                                  <span className="font-mono text-[11px] text-muted truncate">
                                    {project.award.placement} ·{" "}
                                    {project.award.event}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky Interactive Preview Stage + Dossier Column (first on mobile, right on desktop) */}
        <div className="order-1 lg:order-2 lg:sticky lg:top-24 min-w-0 space-y-4">
          <FlagshipInteractiveStage
            projects={visibleProjects}
            active={active}
            previous={previous}
            layerOf={layerOf}
            pad2={pad2}
            onStep={(delta) => show(active + delta)}
            onInteract={touch}
            onHoldAutoplay={handleHoldAutoplay}
          />

          {/* Active Project Dossier Card */}
          <div className="rounded-[14px] bg-card border border-hairline p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-mono">
              <span className="text-muted">
                {current.category} · {current.period}
              </span>
              {current.award && (
                <span className="inline-flex items-center gap-1.5 text-accent font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                  <span>
                    {current.award.placement} · {current.award.event}
                  </span>
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <Link href={`/projects/${current.slug}`} className="group/title block">
                <h3 className="font-display text-[20px] md:text-[23px] font-medium text-ink leading-snug group-hover/title:text-accent transition-colors duration-150">
                  {current.title}
                </h3>
              </Link>
              <p className="text-[13.5px] leading-[1.6] text-secondary line-clamp-2">
                {current.summary}
              </p>
            </div>

            {/* Key Metrics Strip */}
            {current.metrics.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {current.metrics.slice(0, 3).map((m) => (
                  <div
                    key={m.label}
                    className="rounded-[8px] bg-raised border border-hairline px-2.5 py-2 min-w-0"
                  >
                    <p className="font-mono text-[10.5px] text-muted truncate">
                      {m.label}
                    </p>
                    <p className="font-mono text-[12.5px] font-medium text-ink tabular-nums truncate mt-0.5">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Tech Stack Pills */}
            <div className="flex flex-wrap gap-1.5">
              {current.techStack.slice(0, 5).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-[6px] bg-page border border-hairline font-mono text-[11px] text-secondary inline-flex items-center gap-1.5"
                >
                  <TechLogoGroup text={tag} size={13} max={2} />
                  <span>{tag}</span>
                </span>
              ))}
            </div>

            {/* Action Bar */}
            <div className="pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
              <Link
                href={`/projects/${current.slug}`}
                className="h-9 px-4 rounded-[8px] bg-ink text-page text-[13px] font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity duration-150"
              >
                <span>Open case study</span>
                <ArrowRight size={14} strokeWidth={1.6} />
              </Link>

              <div className="flex items-center gap-2">
                {current.links.live && (
                  <a
                    href={current.links.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-3 rounded-[8px] bg-raised border border-hairline text-ink text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:border-strong transition-colors duration-150"
                  >
                    <span>Live Demo</span>
                    <ExternalLink size={12} strokeWidth={1.6} />
                  </a>
                )}
                {current.links.github && (
                  <a
                    href={current.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-3 rounded-[8px] bg-card border border-hairline text-ink text-[12.5px] font-medium inline-flex items-center gap-1 hover:border-strong transition-colors duration-150"
                  >
                    <span>Repo</span>
                    <ArrowUpRight size={13} strokeWidth={1.6} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Screen reader live announcement */}
      <div className="sr-only" aria-live="polite">
        {`${current.title}, ${active + 1} of ${n}`}
      </div>
    </div>
  );
}

export default IndexListCarousel;
