"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import ProjectVisual from "@/components/projects/ProjectVisual";
import { cn } from "@/lib/utils";
import type { Project, ProjectGalleryItem } from "@/data/types";

interface ProjectDetailGalleryProps {
  project: Project;
}

export default function ProjectDetailGallery({
  project,
}: ProjectDetailGalleryProps) {
  const galleryItems: ProjectGalleryItem[] = React.useMemo(() => {
    if (project.gallery && project.gallery.length > 0) {
      return project.gallery;
    }
    if (project.coverImage) {
      return [
        {
          src: project.coverImage,
          alt: `${project.title} preview`,
          caption: project.subtitle,
        },
      ];
    }
    return [];
  }, [project]);

  const hasMultiGallery = galleryItems.length > 1;
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);

  const isLightboxOpen = lightboxIdx !== null && galleryItems.length > 0;

  React.useEffect(() => {
    if (!isLightboxOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowRight" && galleryItems.length > 1) {
        setLightboxIdx((idx) =>
          idx === null ? 0 : (idx + 1) % galleryItems.length
        );
      } else if (e.key === "ArrowLeft" && galleryItems.length > 1) {
        setLightboxIdx((idx) =>
          idx === null
            ? 0
            : (idx - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLightboxOpen, galleryItems.length]);

  const activeItem = galleryItems[activeIdx];
  const lightboxItem =
    lightboxIdx !== null ? galleryItems[lightboxIdx] : undefined;

  return (
    <>
      <section aria-label="Project visual showcase" className="space-y-3">
        {hasMultiGallery ? (
          <div className="rounded-[16px] bg-card border border-hairline p-3 md:p-4 space-y-3">
            {/* Desktop: Expanding Horizontal Strip */}
            <div className="hidden md:flex items-stretch gap-2.5 h-[400px] lg:h-[450px]">
              {galleryItems.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <div
                    key={item.src}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setActiveIdx(idx);
                    }}
                    className={cn(
                      "relative min-w-0 rounded-[12px] overflow-hidden border bg-raised",
                      "transition-[flex-grow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                      isActive
                        ? "flex-[3.2] border-strong"
                        : "flex-[0.75] border-hairline hover:border-strong"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (isActive) {
                          setLightboxIdx(idx);
                        } else {
                          setActiveIdx(idx);
                        }
                      }}
                      aria-label={
                        isActive
                          ? `Inspect screen ${idx + 1} fullscreen: ${item.alt}`
                          : `Select screen ${idx + 1}: ${item.alt}`
                      }
                      className="relative w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                    >
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        priority={idx === 0}
                        sizes="(max-width: 1024px) 100vw, 720px"
                        className="object-cover object-top"
                      />

                      <span
                        className={cn(
                          "absolute top-3 left-3 px-2 py-0.5 rounded-[6px] font-mono text-[11px] tabular-nums backdrop-blur-sm border transition-colors",
                          isActive
                            ? "bg-page/90 border-hairline text-ink font-medium"
                            : "bg-[#0a1026]/80 border-white/15 text-[#f8f6ee]"
                        )}
                      >
                        0{idx + 1}
                      </span>

                      {!isActive && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-[#0a1026]/25 hover:bg-[#0a1026]/10 transition-colors duration-200"
                        />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Mobile: Crisp Active Screen + Thumbnail Strip */}
            <div className="md:hidden space-y-2.5">
              {activeItem && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx(activeIdx)}
                  aria-label={`Inspect screen ${activeIdx + 1} fullscreen`}
                  className="relative w-full aspect-[16/10] rounded-[10px] overflow-hidden border border-hairline bg-raised block cursor-pointer"
                >
                  <Image
                    src={activeItem.src}
                    alt={activeItem.alt}
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-top"
                  />
                </button>
              )}

              <div className="grid grid-cols-3 gap-2">
                {galleryItems.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "relative aspect-[16/10] rounded-[8px] overflow-hidden border bg-raised cursor-pointer transition-[opacity,border-color]",
                        isActive
                          ? "border-accent ring-2 ring-accent/30"
                          : "border-hairline opacity-75 hover:opacity-100"
                      )}
                    >
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        sizes="140px"
                        className="object-cover object-top"
                      />
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-[4px] bg-[#0a1026]/85 font-mono text-[10px] text-[#f8f6ee] tabular-nums">
                        0{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Unified Caption & Fullscreen Bar */}
            {activeItem && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-[11px] text-accent tabular-nums shrink-0">
                    0{activeIdx + 1} / 0{galleryItems.length}
                  </span>
                  <p className="text-[13px] text-secondary truncate">
                    {activeItem.caption || activeItem.alt}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIdx(activeIdx)}
                  className="h-8 px-3 rounded-[7px] bg-raised border border-hairline hover:border-strong text-[12px] font-medium text-ink inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer shrink-0"
                >
                  <Maximize2 size={13} strokeWidth={1.6} />
                  <span>Inspect fullscreen</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="relative rounded-[16px] bg-card border border-hairline p-3 md:p-4">
            <ProjectVisual
              project={project}
              priority
              variant="stage"
              aspectClass="aspect-[16/9]"
              sizes="(max-width: 1024px) 100vw, 840px"
            />
            {project.coverImage && (
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                aria-label="Inspect full image"
                className="absolute top-6 right-6 z-10 h-8 px-3 rounded-[7px] bg-page/90 backdrop-blur-sm border border-hairline hover:border-strong text-[12px] font-medium text-ink inline-flex items-center gap-1.5 shadow-[var(--shadow-sm)] transition-colors duration-150 cursor-pointer"
              >
                <Maximize2 size={13} strokeWidth={1.6} />
                <span className="hidden sm:inline">Inspect full image</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Accessible Lightbox Modal */}
      {isLightboxOpen && lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.alt}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[100] bg-black/88 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[92vw] w-full flex flex-col items-center gap-4"
          >
            {/* Top Bar */}
            <div className="w-full max-w-5xl flex items-center justify-between gap-4 text-white/90">
              <span className="font-mono text-[12px] tabular-nums text-white/75">
                {galleryItems.length > 1
                  ? `${(lightboxIdx ?? 0) + 1} / ${galleryItems.length}`
                  : project.shortTitle ?? project.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close fullscreen preview"
                className="w-9 h-9 rounded-[8px] bg-white/10 hover:bg-white/20 border border-white/15 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <X size={18} strokeWidth={1.7} />
              </button>
            </div>

            {/* Image Container */}
            <div className="relative flex items-center justify-center w-full max-w-5xl">
              {galleryItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((idx) =>
                      idx === null
                        ? 0
                        : (idx - 1 + galleryItems.length) % galleryItems.length
                    )
                  }
                  aria-label="Previous image"
                  className="hidden sm:inline-flex mr-3 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white items-center justify-center cursor-pointer shrink-0 transition-colors"
                >
                  <ChevronLeft size={20} strokeWidth={1.7} />
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxItem.src}
                alt={lightboxItem.alt}
                className="max-w-full max-h-[78vh] w-auto h-auto object-contain rounded-[10px] border border-white/15 bg-[#0a1026]"
              />

              {galleryItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((idx) =>
                      idx === null ? 0 : (idx + 1) % galleryItems.length
                    )
                  }
                  aria-label="Next image"
                  className="hidden sm:inline-flex ml-3 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white items-center justify-center cursor-pointer shrink-0 transition-colors"
                >
                  <ChevronRight size={20} strokeWidth={1.7} />
                </button>
              )}
            </div>

            {/* Caption + Mobile Nav */}
            <div className="flex flex-col sm:flex-row items-center gap-3 text-center">
              <p className="text-[13.5px] text-white/85 max-w-2xl">
                {lightboxItem.caption || lightboxItem.alt}
              </p>
              {galleryItems.length > 1 && (
                <div className="flex sm:hidden items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((idx) =>
                        idx === null
                          ? 0
                          : (idx - 1 + galleryItems.length) %
                            galleryItems.length
                      )
                    }
                    aria-label="Previous image"
                    className="w-9 h-9 rounded-full bg-white/10 border border-white/15 text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft size={18} strokeWidth={1.7} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((idx) =>
                        idx === null ? 0 : (idx + 1) % galleryItems.length
                      )
                    }
                    aria-label="Next image"
                    className="w-9 h-9 rounded-full bg-white/10 border border-white/15 text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight size={18} strokeWidth={1.7} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
