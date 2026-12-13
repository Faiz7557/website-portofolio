import Image from "next/image";
import type { Project } from "@/data/types";

interface ProjectVisualProps {
  project: Project;
  priority?: boolean;
  sizes?: string;
  aspectClass?: string;
}

export default function ProjectVisual({
  project,
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 560px",
  aspectClass = "aspect-[16/10]",
}: ProjectVisualProps) {
  if (project.coverImage) {
    return (
      <div
        className={`relative w-full ${aspectClass} rounded-[10px] overflow-hidden border border-hairline bg-raised`}
      >
        <Image
          src={project.coverImage}
          alt={`${project.title} preview`}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  const primaryMetric = project.metrics[0];
  const secondaryMetrics = project.metrics.slice(1, 3);

  return (
    <div
      className={`relative w-full ${aspectClass} rounded-[10px] overflow-hidden border border-hairline bg-raised p-4 sm:p-5 flex flex-col justify-between`}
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

      <div className="relative flex items-center justify-between gap-2 text-[11px] font-mono text-muted">
        <span className="truncate uppercase tracking-[0.06em]">
          {project.domains[0] ?? project.category}
        </span>
        <span className="tabular-nums shrink-0">{project.year}</span>
      </div>

      <div className="relative my-auto py-2">
        {primaryMetric ? (
          <div>
            <p className="font-mono text-[11px] text-accent mb-1">
              {primaryMetric.label}
            </p>
            <p className="font-serif text-[26px] sm:text-[30px] font-medium leading-tight tracking-[-0.02em] text-ink tabular-nums">
              {primaryMetric.value}
            </p>
          </div>
        ) : (
          <p className="font-serif text-[22px] font-medium text-ink leading-snug line-clamp-2">
            {project.title}
          </p>
        )}
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-hairline">
        <div className="flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-[5px] bg-card border border-hairline font-mono text-[10.5px] text-secondary"
            >
              {tag}
            </span>
          ))}
        </div>
        {secondaryMetrics[0] && (
          <span className="font-mono text-[11px] text-muted tabular-nums">
            {secondaryMetrics[0].value}
          </span>
        )}
      </div>
    </div>
  );
}
