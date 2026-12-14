"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";
import ProjectVisual from "@/components/projects/ProjectVisual";
import { cn } from "@/lib/utils";
import type { Project } from "@/data/types";

export interface ImageGalleryProps {
  projects: Project[];
  className?: string;
}

function chunkProjects(items: Project[], size: number): Project[][] {
  const rows: Project[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

export function ImageGallery({ projects, className }: ImageGalleryProps) {
  const router = useRouter();
  const [expandedSlug, setExpandedSlug] = React.useState<string | null>(null);
  const lastPointerType = React.useRef<string>("mouse");

  const rowsOfFour = React.useMemo(() => chunkProjects(projects, 4), [projects]);

  const handleCardSurfaceClick = (
    e: React.MouseEvent<HTMLElement>,
    project: Project,
    isExpanded: boolean
  ) => {
    const target = e.target as HTMLElement;
    if (target.closest("a, button")) return;

    if (lastPointerType.current !== "mouse" && !isExpanded) {
      setExpandedSlug(project.slug);
      return;
    }

    router.push(`/projects/${project.slug}`);
  };

  return (
    <div
      className={cn("w-full min-w-0 space-y-3 lg:space-y-4", className)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setExpandedSlug(null);
      }}
    >
      {rowsOfFour.map((chunk, chunkIdx) => {
        const pairs = [chunk.slice(0, 2), chunk.slice(2, 4)].filter(
          (pair) => pair.length > 0
        );
        const hasExpandedInChunk = chunk.some((p) => p.slug === expandedSlug);

        // Guard incomplete last row on desktop so 1–2 items don't stretch across 1152px awkwardly
        const desktopWidthGuard =
          chunk.length === 1
            ? "lg:max-w-[440px]"
            : chunk.length === 2
              ? "lg:max-w-[760px]"
              : "";

        return (
          <div
            key={chunk.map((p) => p.slug).join("-")}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse" && hasExpandedInChunk) {
                setExpandedSlug(null);
              }
            }}
            className={cn(
              "flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-2.5 lg:h-[410px] w-full min-w-0",
              desktopWidthGuard
            )}
          >
            {pairs.map((pair, pairIdx) => {
              const hasExpandedInPair = pair.some(
                (p) => p.slug === expandedSlug
              );
              const mobileWidthGuard =
                pair.length === 1 ? "max-w-[72%] sm:max-w-[55%] lg:max-w-none" : "";

              return (
                <div
                  key={`${chunkIdx}-${pairIdx}`}
                  className={cn(
                    "flex items-stretch gap-2.5 h-[310px] sm:h-[340px] w-full min-w-0 lg:contents",
                    mobileWidthGuard
                  )}
                >
                  {pair.map((project, itemIdx) => {
                    const isExpanded = expandedSlug === project.slug;
                    const primaryMetric = project.metrics[0];
                    const globalIdx = chunkIdx * 4 + pairIdx * 2 + itemIdx;

                    // Flex sizing: 2-col on mobile, 4-col on desktop
                    const flexGrowClass = isExpanded
                      ? "flex-[2.15] lg:flex-[2.45]"
                      : hasExpandedInChunk
                        ? hasExpandedInPair
                          ? "flex-[1] lg:flex-[0.85]"
                          : "flex-1 lg:flex-[0.85]"
                        : "flex-1 lg:flex-1";

                    return (
                      <article
                        key={project.slug}
                        data-expanded={isExpanded ? "1" : "0"}
                        onPointerDown={(e) => {
                          lastPointerType.current = e.pointerType;
                        }}
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") {
                            setExpandedSlug(project.slug);
                          }
                        }}
                        onFocusCapture={() => setExpandedSlug(project.slug)}
                        onClick={(e) =>
                          handleCardSurfaceClick(e, project, isExpanded)
                        }
                        className={cn(
                          "group relative min-w-0 rounded-[12px] overflow-hidden border bg-raised flex flex-col justify-end cursor-pointer select-none",
                          "transition-[flex-grow,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          isExpanded
                            ? "border-accent/60 shadow-[var(--shadow-float)]"
                            : "border-hairline hover:border-strong",
                          flexGrowClass
                        )}
                      >
                        {/* Artwork / Adaptive Editorial Mat / Native Blueprint */}
                        <ProjectVisual
                          project={project}
                          fillContainer
                          variant="accordion"
                          priority={globalIdx < 4}
                          sizes="(max-width: 1024px) 50vw, 360px"
                        />

                        {/* Contrast-safe Celestial Night bottom scrim */}
                        <div
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute inset-0 transition-opacity duration-300",
                            isExpanded
                              ? "bg-gradient-to-t from-[#0a1026]/96 via-[#0a1026]/82 via-52% to-[#0a1026]/10"
                              : "bg-gradient-to-t from-[#0a1026]/95 via-[#0a1026]/65 via-30% to-transparent"
                          )}
                        />

                        {/* Top-left subtle indicator when collapsed/expanded */}
                        <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-2">
                          {project.links.live ? (
                            <span className="px-2 py-0.5 rounded-[5px] bg-[#0a1026]/80 backdrop-blur-sm border border-white/15 font-mono text-[10px] text-[#f8f6ee]">
                              Live
                            </span>
                          ) : (
                            <span />
                          )}
                          <span className="px-2 py-0.5 rounded-[5px] bg-[#0a1026]/75 backdrop-blur-sm border border-white/10 font-mono text-[10px] text-[#c7d2e0] tabular-nums">
                            {project.year}
                          </span>
                        </div>

                        {/* Bottom Content Overlay */}
                        <div className="relative z-10 p-3 sm:p-4 flex flex-col gap-1.5 min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0 font-mono text-[10.5px]">
                            {project.award ? (
                              <span className="inline-flex items-center gap-1.5 text-[#f0d79a] font-medium truncate">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#f0d79a] shrink-0" />
                                <span className="truncate">
                                  {project.award.placement}
                                </span>
                              </span>
                            ) : (
                              <span className="text-[#c7d2e0] truncate">
                                {project.category}
                              </span>
                            )}
                          </div>

                          <h3 className="font-display font-medium text-[#f8f6ee] leading-[1.2] min-w-0">
                            <Link
                              href={`/projects/${project.slug}`}
                              onClick={(e) => {
                                if (
                                  lastPointerType.current !== "mouse" &&
                                  !isExpanded
                                ) {
                                  e.preventDefault();
                                  setExpandedSlug(project.slug);
                                }
                              }}
                              className={cn(
                                "block hover:text-[#f0d79a] transition-colors duration-150 focus-visible:outline-none focus-visible:underline",
                                isExpanded
                                  ? "text-[16px] sm:text-[19px] line-clamp-2"
                                  : "text-[14px] sm:text-[15.5px] line-clamp-2"
                              )}
                            >
                              {isExpanded
                                ? project.title
                                : (project.shortTitle ?? project.title)}
                            </Link>
                          </h3>

                          {/* Expanded Detail Drawer */}
                          <div
                            className={cn(
                              "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                              isExpanded
                                ? "grid-rows-[1fr] opacity-100"
                                : "grid-rows-[0fr] opacity-0 pointer-events-none"
                            )}
                          >
                            <div className="overflow-hidden space-y-2.5 pt-0.5">
                              <p className="text-[12px] sm:text-[12.5px] leading-[1.45] text-[#c7d2e0] line-clamp-2">
                                {project.subtitle}
                              </p>

                              {primaryMetric && (
                                <div className="inline-flex items-center gap-2 px-2 py-1 rounded-[6px] bg-white/10 border border-white/15 font-mono text-[10.5px] text-[#f8f6ee] max-w-full">
                                  <span className="text-[#c7d2e0] truncate">
                                    {primaryMetric.label}:
                                  </span>
                                  <span className="font-medium tabular-nums shrink-0">
                                    {primaryMetric.value}
                                  </span>
                                </div>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15">
                                <Link
                                  href={`/projects/${project.slug}`}
                                  tabIndex={isExpanded ? 0 : -1}
                                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#f0d79a] hover:underline"
                                >
                                  <span>Open Case Study</span>
                                  <ArrowRight size={12} strokeWidth={1.7} />
                                </Link>

                                <div className="flex items-center gap-2.5">
                                  {project.links.live && (
                                    <a
                                      href={project.links.live}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      tabIndex={isExpanded ? 0 : -1}
                                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#f8f6ee] hover:text-[#f0d79a]"
                                    >
                                      <span>Live</span>
                                      <ExternalLink size={11} strokeWidth={1.6} />
                                    </a>
                                  )}
                                  {project.links.github && (
                                    <a
                                      href={project.links.github}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      tabIndex={isExpanded ? 0 : -1}
                                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#c7d2e0] hover:text-[#f8f6ee]"
                                    >
                                      <span>Code</span>
                                      <ArrowUpRight size={11} strokeWidth={1.6} />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default ImageGallery;
