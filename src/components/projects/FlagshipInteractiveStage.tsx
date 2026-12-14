"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Maximize2,
  ShieldAlert,
  X,
  ZoomIn,
} from "lucide-react";
import FlagshipDataViz, {
  hasFlagshipDataViz,
} from "@/components/projects/FlagshipDataViz";
import ProjectVisual from "@/components/projects/ProjectVisual";
import { cn } from "@/lib/utils";
import type { Project, ProjectGalleryItem } from "@/data/types";

type StageMode = "preview" | "evidence" | "live";

interface FlagshipInteractiveStageProps {
  projects: Project[];
  active: number;
  previous: number;
  layerOf: (
    i: number,
    active: number,
    previous: number
  ) => "on" | "was" | "after" | "before";
  pad2: (n: number) => string;
  onStep?: (delta: number) => void;
  onInteract?: () => void;
  onHoldAutoplay?: (hold: boolean) => void;
}

const STAGE_INTERACTIVE_CSS = `
.il-parallax-inner {
  transform: perspective(1100px) rotateY(calc(var(--px, 0) * 1.6deg)) rotateX(calc(var(--py, 0) * -1.4deg)) scale(1.005);
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}
@media (prefers-reduced-motion: reduce) {
  .il-parallax-inner {
    transform: none !important;
    transition: none !important;
  }
}
`;

export default function FlagshipInteractiveStage({
  projects,
  active,
  previous,
  layerOf,
  pad2,
  onStep,
  onInteract,
  onHoldAutoplay,
}: FlagshipInteractiveStageProps) {
  const n = projects.length;
  const current = projects[active];

  const [local, setLocal] = React.useState<{
    slug: string;
    mode: StageMode;
    screenIdx: number;
    liveVariant: "primary" | "secondary";
    loadedLiveUrl: string | null;
  }>({
    slug: "",
    mode: "preview",
    screenIdx: 0,
    liveVariant: "primary",
    loadedLiveUrl: null,
  });

  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [liveModalOpen, setLiveModalOpen] = React.useState(false);
  const [loupeActive, setLoupeActive] = React.useState(false);

  const stageBoxRef = React.useRef<HTMLDivElement>(null);
  const parallaxRef = React.useRef<HTMLDivElement>(null);
  const loupeRef = React.useRef<HTMLDivElement>(null);
  const naturalDimsRef = React.useRef<
    Record<string, { width: number; height: number }>
  >({});

  const isSameSlug = current ? local.slug === current.slug : false;
  const mode: StageMode = isSameSlug ? local.mode : "preview";
  const screenIdx = isSameSlug ? local.screenIdx : 0;
  const liveVariant = isSameSlug ? local.liveVariant : "primary";

  const galleryItems: ProjectGalleryItem[] = React.useMemo(() => {
    if (!current) return [];
    if (current.gallery && current.gallery.length > 0) return current.gallery;
    if (current.coverImage) {
      return [
        {
          src: current.coverImage,
          alt: `${current.title} preview`,
          caption: current.subtitle,
        },
      ];
    }
    return [];
  }, [current]);

  const safeScreenIdx =
    galleryItems.length > 0 ? screenIdx % galleryItems.length : 0;
  const activeGalleryItem = galleryItems[safeScreenIdx];
  const activeDisplaySrc = activeGalleryItem?.src ?? current?.coverImage;

  const hasLive = Boolean(current?.links.live);
  const liveUrl =
    liveVariant === "secondary" && current?.links.liveSecondary
      ? current.links.liveSecondary.url
      : current?.links.live;
  const isLiveLoaded = isSameSlug && local.loadedLiveUrl === liveUrl;

  const isDataViz = current ? hasFlagshipDataViz(current.slug) : false;
  const enableLoupe =
    mode === "preview" &&
    !lightboxOpen &&
    !liveModalOpen &&
    current?.imageFit === "contain-mat" &&
    Boolean(activeDisplaySrc);

  // Sync continuous autoplay hold when inspecting Evidence, Live, or Modals
  React.useEffect(() => {
    onHoldAutoplay?.(mode !== "preview" || lightboxOpen || liveModalOpen);
  }, [mode, lightboxOpen, liveModalOpen, onHoldAutoplay]);

  // Modal keyboard & scroll lock
  React.useEffect(() => {
    if (!lightboxOpen && !liveModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
        setLiveModalOpen(false);
      } else if (
        lightboxOpen &&
        galleryItems.length > 1 &&
        (e.key === "ArrowRight" || e.key === "ArrowLeft") &&
        current
      ) {
        const delta = e.key === "ArrowRight" ? 1 : -1;
        setLocal((prev) => {
          const curIdx = prev.slug === current.slug ? prev.screenIdx : 0;
          const nextIdx =
            (curIdx + delta + galleryItems.length) % galleryItems.length;
          return {
            slug: current.slug,
            mode: "preview",
            screenIdx: nextIdx,
            liveVariant:
              prev.slug === current.slug ? prev.liveVariant : "primary",
            loadedLiveUrl:
              prev.slug === current.slug ? prev.loadedLiveUrl : null,
          };
        });
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [lightboxOpen, liveModalOpen, galleryItems.length, current]);

  const setModeForCurrent = (nextMode: StageMode) => {
    if (!current) return;
    onInteract?.();
    setLoupeActive(false);
    setLocal((prev) => ({
      slug: current.slug,
      mode: nextMode,
      screenIdx: prev.slug === current.slug ? prev.screenIdx : 0,
      liveVariant: prev.slug === current.slug ? prev.liveVariant : "primary",
      loadedLiveUrl:
        prev.slug === current.slug ? prev.loadedLiveUrl : null,
    }));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || mode !== "preview") return;
    const box = stageBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // 1. Subtle cursor micro-parallax (DOM CSS vars only -> zero re-renders)
    if (parallaxRef.current) {
      const nx = Math.max(-1, Math.min(1, (mx / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (my / rect.height - 0.5) * 2));
      parallaxRef.current.style.setProperty("--px", nx.toFixed(3));
      parallaxRef.current.style.setProperty("--py", ny.toFixed(3));
    }

    // 2. Optical Magnifier Loupe for contain-mat posters & heatmaps
    if (!enableLoupe || !activeDisplaySrc) {
      if (loupeActive) setLoupeActive(false);
      return;
    }

    const pad = rect.width >= 640 ? 20 : 12;
    const innerW = Math.max(1, rect.width - pad * 2);
    const innerH = Math.max(1, rect.height - pad * 2);
    const dims = naturalDimsRef.current[activeDisplaySrc];
    const imgRatio = dims ? dims.width / dims.height : 1.4;
    const boxRatio = innerW / innerH;

    let drawW = innerW;
    let drawH = innerH;
    let drawX = pad;
    let drawY = pad;

    if (imgRatio > boxRatio) {
      drawW = innerW;
      drawH = innerW / imgRatio;
      drawX = pad;
      drawY = pad + (innerH - drawH) / 2;
    } else {
      drawH = innerH;
      drawW = innerH * imgRatio;
      drawX = pad + (innerW - drawW) / 2;
      drawY = pad;
    }

    const insideArtwork =
      mx >= drawX &&
      mx <= drawX + drawW &&
      my >= drawY &&
      my <= drawY + drawH;

    // Keep top control bar clear of loupe
    const clearOfControls = my > 52;

    if (insideArtwork && clearOfControls) {
      if (!loupeActive) setLoupeActive(true);
      const u = (mx - drawX) / drawW;
      const v = (my - drawY) / drawH;
      const zoom = 2.6;
      const half = 82; // 164px / 2
      if (loupeRef.current) {
        loupeRef.current.style.left = `${mx - half}px`;
        loupeRef.current.style.top = `${my - half}px`;
        loupeRef.current.style.backgroundImage = `url("${activeDisplaySrc}")`;
        loupeRef.current.style.backgroundSize = `${(drawW * zoom).toFixed(1)}px ${(drawH * zoom).toFixed(1)}px`;
        loupeRef.current.style.backgroundPosition = `${(half - u * drawW * zoom).toFixed(1)}px ${(half - v * drawH * zoom).toFixed(1)}px`;
      }
    } else if (loupeActive) {
      setLoupeActive(false);
    }
  };

  const handlePointerLeave = () => {
    if (parallaxRef.current) {
      parallaxRef.current.style.setProperty("--px", "0");
      parallaxRef.current.style.setProperty("--py", "0");
    }
    if (loupeActive) setLoupeActive(false);
  };

  if (!current) return null;

  return (
    <>
      <style>{STAGE_INTERACTIVE_CSS}</style>

      <div
        ref={stageBoxRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="group relative aspect-[4/3] sm:aspect-[16/10] w-full rounded-[14px] overflow-hidden border border-hairline bg-raised shadow-[var(--shadow-sm)]"
      >
        {/* Directional Wipe Layer Stack + Tactile Micro-Parallax */}
        <div
          ref={parallaxRef}
          onClick={() => {
            if (mode === "preview" && !isDataViz && activeDisplaySrc) {
              onInteract?.();
              setLoupeActive(false);
              setLightboxOpen(true);
            }
          }}
          className={cn(
            "il-parallax-inner relative w-full h-full",
            mode === "preview" && !isDataViz && activeDisplaySrc
              ? "cursor-zoom-in"
              : mode !== "preview"
                ? "pointer-events-none"
                : ""
          )}
        >
          {projects.map((project, i) => {
            const isActiveSlide = i === active;
            const slideProject =
              isActiveSlide && activeDisplaySrc
                ? { ...project, coverImage: activeDisplaySrc }
                : project;

            return (
              <div
                key={project.slug}
                data-l={layerOf(i, active, previous)}
                aria-hidden={!isActiveSlide || mode !== "preview"}
                className="il-pane-slide"
              >
                {hasFlagshipDataViz(project.slug) ? (
                  <FlagshipDataViz
                    slug={project.slug}
                    onInteract={onInteract}
                  />
                ) : (
                  <ProjectVisual
                    project={slideProject}
                    fillContainer
                    variant="stage"
                    priority={i === 0}
                    sizes="(max-width: 1024px) 100vw, 640px"
                    onImageLoad={(dims) => {
                      if (slideProject.coverImage) {
                        naturalDimsRef.current[slideProject.coverImage] = dims;
                      }
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Optical Hover Magnifier Loupe (contain-mat desktop posters & heatmaps) */}
        <div
          ref={loupeRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute z-30 w-[164px] h-[164px] rounded-full border-2 border-accent bg-raised bg-no-repeat shadow-[0_16px_38px_rgba(0,0,0,0.34)] transition-opacity duration-150 hidden lg:block",
            loupeActive ? "opacity-100" : "opacity-0"
          )}
        />

        {/* Top Interactive Control Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 z-20 flex items-center justify-between gap-2"
        >
          {/* Left: Counter Badge + Mobile Prev/Next */}
          <div className="pointer-events-auto flex items-center gap-1.5 min-w-0">
            <span className="px-2 sm:px-2.5 py-1 rounded-[7px] bg-page/90 backdrop-blur-sm border border-hairline font-mono text-[10.5px] sm:text-[11px] text-ink tabular-nums truncate">
              {pad2(active + 1)}/{pad2(n)}
              <span className="hidden sm:inline"> · {current.category}</span>
            </span>

            {n > 1 && onStep && (
              <div className="flex items-center gap-1 lg:hidden">
                <button
                  type="button"
                  onClick={() => {
                    onInteract?.();
                    onStep(-1);
                  }}
                  aria-label="Previous flagship project"
                  className="w-7 h-7 rounded-[6px] bg-page/90 backdrop-blur-sm border border-hairline text-ink inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft size={14} strokeWidth={1.7} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInteract?.();
                    onStep(1);
                  }}
                  aria-label="Next flagship project"
                  className="w-7 h-7 rounded-[6px] bg-page/90 backdrop-blur-sm border border-hairline text-ink inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight size={14} strokeWidth={1.7} />
                </button>
              </div>
            )}
          </div>

          {/* Right: Mode Toggle [Preview | Evidence | Live] + Fullscreen */}
          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <div
              role="tablist"
              aria-label="Cover display mode"
              className="inline-flex items-center p-0.5 rounded-[8px] bg-page/90 backdrop-blur-sm border border-hairline shadow-[var(--shadow-sm)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "preview"}
                onClick={() => setModeForCurrent("preview")}
                className={cn(
                  "h-6 px-2 rounded-[6px] font-mono text-[10.5px] inline-flex items-center gap-1 transition-colors cursor-pointer",
                  mode === "preview"
                    ? "bg-ink text-page font-medium"
                    : "text-secondary hover:text-ink"
                )}
              >
                <ImageIcon size={11} strokeWidth={1.7} />
                <span className="hidden sm:inline">Preview</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={mode === "evidence"}
                onClick={() => setModeForCurrent("evidence")}
                className={cn(
                  "h-6 px-2 rounded-[6px] font-mono text-[10.5px] inline-flex items-center gap-1 transition-colors cursor-pointer",
                  mode === "evidence"
                    ? "bg-ink text-page font-medium"
                    : "text-secondary hover:text-ink"
                )}
              >
                <FileText size={11} strokeWidth={1.7} />
                <span>Evidence</span>
              </button>

              {hasLive && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "live"}
                  onClick={() => setModeForCurrent("live")}
                  className={cn(
                    "h-6 px-2 rounded-[6px] font-mono text-[10.5px] inline-flex items-center gap-1 transition-colors cursor-pointer",
                    mode === "live"
                      ? "bg-accent text-page font-medium"
                      : "text-accent hover:bg-accent-soft"
                  )}
                >
                  <Globe size={11} strokeWidth={1.7} />
                  <span>Live</span>
                </button>
              )}
            </div>

            {((mode === "preview" && !isDataViz && activeDisplaySrc) ||
              mode === "live") && (
              <button
                type="button"
                onClick={() => {
                  onInteract?.();
                  setLoupeActive(false);
                  if (mode === "live") {
                    setLiveModalOpen(true);
                  } else {
                    setLightboxOpen(true);
                  }
                }}
                aria-label={
                  mode === "live"
                    ? "Expand live preview"
                    : "Open fullscreen preview"
                }
                title={
                  mode === "live"
                    ? "Expand live preview"
                    : "Open fullscreen preview"
                }
                className="w-7 h-7 rounded-[7px] bg-page/90 backdrop-blur-sm border border-hairline hover:border-strong text-ink inline-flex items-center justify-center shadow-[var(--shadow-sm)] cursor-pointer transition-colors"
              >
                <Maximize2 size={12} strokeWidth={1.7} />
              </button>
            )}
          </div>
        </div>

        {/* Bottom Dock: Multi-Screen Switcher (for 5 multi-screen flagships) OR Loupe Hint */}
        {mode === "preview" && galleryItems.length > 1 && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 z-20 flex items-center justify-between gap-2"
          >
            <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-[8px] bg-page/92 backdrop-blur-sm border border-hairline shadow-[var(--shadow-sm)] max-w-full overflow-x-auto">
              {galleryItems.map((item, idx) => {
                const isSelected = idx === safeScreenIdx;
                return (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => {
                      onInteract?.();
                      setLocal({
                        slug: current.slug,
                        mode: "preview",
                        screenIdx: idx,
                        liveVariant,
                        loadedLiveUrl: local.loadedLiveUrl,
                      });
                    }}
                    aria-pressed={isSelected}
                    className={cn(
                      "h-6 px-2 rounded-[6px] font-mono text-[10.5px] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0",
                      isSelected
                        ? "bg-ink text-page font-medium"
                        : "text-secondary hover:text-ink hover:bg-raised"
                    )}
                  >
                    <span className="tabular-nums">{pad2(idx + 1)}</span>
                    {isSelected && item.caption && (
                      <span className="hidden sm:inline font-sans text-[11px] max-w-[220px] truncate">
                        {item.caption}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {enableLoupe && galleryItems.length <= 1 && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-3 left-3 z-20 hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] bg-page/88 backdrop-blur-sm border border-hairline font-mono text-[10.5px] text-secondary transition-opacity duration-150",
              loupeActive ? "opacity-0" : "opacity-100"
            )}
          >
            <ZoomIn size={11} strokeWidth={1.7} className="text-accent" />
            <span>Hover to magnify · Click to expand</span>
          </div>
        )}

        {/* Mode: Evidence X-Ray Brief Overlay */}
        {mode === "evidence" && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 z-15 bg-card/97 backdrop-blur-md pt-12 sm:pt-14 px-4 sm:px-5 pb-4 overflow-y-auto space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-[9px] bg-raised/70 border border-hairline p-3 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
                  01 · Problem Context
                </p>
                <p className="text-[12px] leading-[1.5] text-ink">
                  {current.problem}
                </p>
              </div>
              <div className="rounded-[9px] bg-raised/70 border border-hairline p-3 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
                  02 · Engineering Approach
                </p>
                <p className="text-[12px] leading-[1.5] text-ink">
                  {current.approach}
                </p>
              </div>
            </div>

            <div className="rounded-[9px] bg-page/80 border border-hairline p-3 space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                03 · Measured Impact
              </p>
              <ul className="space-y-1 text-[12px] leading-[1.45] text-secondary">
                {current.impact.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0 mt-[6px]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {current.honestBoundary && (
              <div className="rounded-[9px] bg-accent-soft border border-accent-border p-3 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-accent inline-flex items-center gap-1.5 font-medium">
                  <ShieldAlert size={11} strokeWidth={1.7} />
                  <span>04 · Honesty &amp; Scope Boundary</span>
                </p>
                <p className="text-[11.5px] leading-[1.5] text-ink">
                  {current.honestBoundary}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Mode: On-Demand Lazy Live App Embed */}
        {mode === "live" && liveUrl && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 z-15 bg-card flex flex-col pt-11 sm:pt-12"
          >
            <div className="relative flex-1 min-h-0 bg-raised border-t border-hairline">
              <iframe
                key={liveUrl}
                src={liveUrl}
                title={`${current.title} live preview`}
                onLoad={() =>
                  setLocal((prev) => ({
                    ...prev,
                    slug: current.slug,
                    loadedLiveUrl: liveUrl,
                  }))
                }
                className="absolute inset-0 w-full h-full border-0 bg-white"
              />
              {!isLiveLoaded && (
                <div className="pointer-events-none absolute inset-0 z-10 bg-raised flex flex-col items-center justify-center gap-2 text-center px-4">
                  <span className="font-mono text-[11.5px] text-accent">
                    Loading interactive demo…
                  </span>
                  <span className="font-mono text-[10.5px] text-muted truncate max-w-full">
                    {liveUrl}
                  </span>
                </div>
              )}
            </div>

            <div className="px-3 py-2 bg-card border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <div className="flex items-center gap-1.5">
                {current.links.liveSecondary && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLocal((prev) => ({
                          ...prev,
                          slug: current.slug,
                          liveVariant: "primary",
                        }))
                      }
                      className={cn(
                        "h-6 px-2 rounded-[5px] cursor-pointer transition-colors",
                        liveVariant === "primary"
                          ? "bg-ink text-page font-medium"
                          : "bg-raised text-secondary hover:text-ink"
                      )}
                    >
                      SpareKit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLocal((prev) => ({
                          ...prev,
                          slug: current.slug,
                          liveVariant: "secondary",
                        }))
                      }
                      className={cn(
                        "h-6 px-2 rounded-[5px] cursor-pointer transition-colors",
                        liveVariant === "secondary"
                          ? "bg-ink text-page font-medium"
                          : "bg-raised text-secondary hover:text-ink"
                      )}
                    >
                      PlantPulse
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setModeForCurrent("preview")}
                  className="text-secondary hover:text-ink cursor-pointer"
                >
                  Exit Live
                </button>
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline inline-flex items-center gap-1"
                >
                  <span>Open Tab</span>
                  <ExternalLink size={11} strokeWidth={1.7} />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Fullscreen Image Lightbox */}
      {lightboxOpen && activeGalleryItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeGalleryItem.alt}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[100] bg-black/88 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[92vw] w-full flex flex-col items-center gap-4"
          >
            <div className="w-full max-w-5xl flex items-center justify-between gap-4 text-white/90">
              <span className="font-mono text-[12px] tabular-nums text-white/80 truncate">
                {current.shortTitle ?? current.title}
                {galleryItems.length > 1
                  ? ` · ${pad2(safeScreenIdx + 1)} / ${pad2(galleryItems.length)}`
                  : ""}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen preview"
                className="w-9 h-9 rounded-[8px] bg-white/10 hover:bg-white/20 border border-white/15 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <X size={18} strokeWidth={1.7} />
              </button>
            </div>

            <div className="relative flex items-center justify-center w-full max-w-5xl">
              {galleryItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLocal((prev) => ({
                      ...prev,
                      slug: current.slug,
                      mode: "preview",
                      screenIdx:
                        (safeScreenIdx - 1 + galleryItems.length) %
                        galleryItems.length,
                    }))
                  }
                  aria-label="Previous screen"
                  className="hidden sm:inline-flex mr-3 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white items-center justify-center cursor-pointer shrink-0"
                >
                  <ChevronLeft size={20} strokeWidth={1.7} />
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeGalleryItem.src}
                alt={activeGalleryItem.alt}
                className="max-w-full max-h-[78vh] w-auto h-auto object-contain rounded-[10px] border border-white/15 bg-[#161513]"
              />

              {galleryItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLocal((prev) => ({
                      ...prev,
                      slug: current.slug,
                      mode: "preview",
                      screenIdx: (safeScreenIdx + 1) % galleryItems.length,
                    }))
                  }
                  aria-label="Next screen"
                  className="hidden sm:inline-flex ml-3 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white items-center justify-center cursor-pointer shrink-0"
                >
                  <ChevronRight size={20} strokeWidth={1.7} />
                </button>
              )}
            </div>

            <p className="text-[13.5px] text-white/85 text-center max-w-2xl">
              {activeGalleryItem.caption || activeGalleryItem.alt}
            </p>
          </div>
        </div>
      )}

      {/* Expanded Live App Modal (92vw x 82vh) */}
      {liveModalOpen && liveUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title} expanded live app`}
          onClick={() => setLiveModalOpen(false)}
          className="fixed inset-0 z-[100] bg-black/88 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[92vw] h-[84vh] rounded-[14px] overflow-hidden bg-card border border-white/15 flex flex-col shadow-2xl"
          >
            <div className="px-4 py-2.5 bg-card border-b border-hairline flex items-center justify-between gap-3">
              <span className="font-mono text-[12px] text-ink truncate">
                {current.title} · {liveUrl}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 px-3 rounded-[7px] bg-raised border border-hairline text-[12px] font-medium text-ink inline-flex items-center gap-1.5"
                >
                  <span>Open Tab</span>
                  <ExternalLink size={12} />
                </a>
                <button
                  type="button"
                  onClick={() => setLiveModalOpen(false)}
                  aria-label="Close expanded live app"
                  className="w-8 h-8 rounded-[7px] bg-raised border border-hairline text-ink inline-flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <iframe
              src={liveUrl}
              title={`${current.title} expanded live demo`}
              className="w-full flex-1 border-0 bg-white"
            />
          </div>
        </div>
      )}
    </>
  );
}
