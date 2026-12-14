import Image from "next/image";
import { TechLogoGroup } from "@/components/ui/tech-logo";
import { cn } from "@/lib/utils";
import type { ImageFitMode, Project } from "@/data/types";

export interface ProjectVisualProps {
  project: Project;
  priority?: boolean;
  sizes?: string;
  aspectClass?: string;
  variant?: "card" | "stage" | "accordion";
  imageFitOverride?: ImageFitMode;
  fillContainer?: boolean;
  className?: string;
  onImageLoad?: (dims: { width: number; height: number }) => void;
}

export default function ProjectVisual({
  project,
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 560px",
  aspectClass = "aspect-[16/10]",
  variant = "card",
  imageFitOverride,
  fillContainer = false,
  className,
  onImageLoad,
}: ProjectVisualProps) {
  const frameClass = fillContainer
    ? "absolute inset-0 w-full h-full"
    : cn("relative w-full", aspectClass, "rounded-[10px] border border-hairline");

  if (project.coverImage) {
    const fit = imageFitOverride ?? project.imageFit ?? "cover-top";

    if (fit === "contain-mat") {
      return (
        <div
          className={cn(
            frameClass,
            "overflow-hidden bg-raised",
            className
          )}
        >
          {/* Low-opacity ambient backdrop so editorial mat harmonizes with artwork */}
          <Image
            src={project.coverImage}
            alt=""
            aria-hidden="true"
            fill
            sizes={sizes}
            className="object-cover object-center opacity-[0.14] dark:opacity-[0.18] blur-2xl scale-110 pointer-events-none select-none"
          />

          {/* Subtle architectural grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.045] pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          {/* Safe-padded uncropped visual */}
          <div
            className={cn(
              "relative w-full h-full",
              variant === "accordion"
                ? "px-2.5 pt-2.5 pb-20"
                : variant === "stage"
                  ? "p-3 sm:p-5"
                  : "p-2.5 sm:p-3.5"
            )}
          >
            <div className="relative w-full h-full">
              <Image
                src={project.coverImage}
                alt={`${project.title} preview`}
                fill
                priority={priority}
                sizes={sizes}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth && img.naturalHeight) {
                    onImageLoad?.({
                      width: img.naturalWidth,
                      height: img.naturalHeight,
                    });
                  }
                }}
                className="object-contain object-center drop-shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition-transform duration-300 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={cn(frameClass, "overflow-hidden bg-raised", className)}>
        <Image
          src={project.coverImage}
          alt={`${project.title} preview`}
          fill
          priority={priority}
          sizes={sizes}
          className={cn(
            "object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
            fit === "cover-center" ? "object-center" : "object-top"
          )}
        />
      </div>
    );
  }

  // Native editorial blueprint fallback for projects without coverImage
  const primaryMetric = project.metrics[0];
  const secondaryMetric = project.metrics[1];
  const isAccordion = variant === "accordion";
  const isStage = variant === "stage";

  return (
    <div
      className={cn(
        frameClass,
        "overflow-hidden bg-raised flex flex-col justify-between",
        isAccordion
          ? "px-3.5 pt-3.5 pb-28"
          : isStage
            ? "p-6 sm:p-8"
            : "p-4 sm:p-5",
        className
      )}
    >
      {/* Subtle Blueprint Grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Warm Editorial Radial Accent */}
      <div
        aria-hidden="true"
        className="absolute -top-16 -right-16 w-64 h-64 rounded-full pointer-events-none opacity-65"
        style={{
          background:
            "radial-gradient(circle, var(--accent-soft) 0%, transparent 72%)",
        }}
      />

      {/* Top Metadata Row */}
      <div
        className={cn(
          "relative flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px] font-mono text-muted",
          isAccordion && "pr-14"
        )}
      >
        <span className="truncate uppercase tracking-[0.06em]">
          {project.domains[0] ?? project.category}
        </span>
        {!isAccordion && (
          <div className="flex items-center gap-2 shrink-0">
            {project.award && (
              <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-accent-soft border border-accent-border text-accent text-[10px]">
                <span className="w-1 h-1 rounded-full bg-accent" />
                {project.award.event}
              </span>
            )}
            <span className="tabular-nums">{project.year}</span>
          </div>
        )}
      </div>

      {/* Centerpiece Display Metric */}
      <div className={cn("relative my-auto", isAccordion ? "py-1" : "py-2")}>
        {primaryMetric ? (
          <div>
            <p className="font-mono text-[10.5px] sm:text-[11px] text-accent mb-1 truncate">
              {primaryMetric.label}
            </p>
            <p
              className={cn(
                "font-serif font-medium leading-[1.1] tracking-[-0.02em] text-ink tabular-nums",
                isAccordion
                  ? "text-[20px] sm:text-[24px] line-clamp-2"
                  : isStage
                    ? "text-[28px] sm:text-[36px]"
                    : "text-[24px] sm:text-[28px]"
              )}
            >
              {primaryMetric.value}
            </p>
          </div>
        ) : (
          <p
            className={cn(
              "font-serif font-medium text-ink leading-snug line-clamp-2",
              isAccordion ? "text-[18px]" : "text-[22px]"
            )}
          >
            {project.shortTitle ?? project.title}
          </p>
        )}

        {isStage && secondaryMetric && (
          <p className="font-mono text-[12px] text-secondary mt-3 tabular-nums">
            {secondaryMetric.label}:{" "}
            <span className="text-ink font-medium">{secondaryMetric.value}</span>
          </p>
        )}
      </div>

      {/* Bottom Stack Strip (hidden in accordion where bottom overlay holds info) */}
      {!isAccordion && (
        <div className="relative flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-hairline">
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.slice(0, isStage ? 4 : 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-[5px] bg-card border border-hairline font-mono text-[10.5px] text-secondary inline-flex items-center gap-1.5"
              >
                <TechLogoGroup text={tag} size={12} max={2} />
                <span>{tag}</span>
              </span>
            ))}
          </div>
          {!isStage && secondaryMetric && (
            <span className="font-mono text-[11px] text-muted tabular-nums">
              {secondaryMetric.value}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
