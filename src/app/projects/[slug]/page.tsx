import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import ProjectVisual from "@/components/projects/ProjectVisual";
import { PROJECTS } from "@/data/projects";
import { getProjectBySlug } from "@/data/stats";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const related = PROJECTS.filter(
    (p) =>
      p.slug !== project.slug &&
      (p.domains.some((d) => project.domains.includes(d)) ||
        p.category === project.category)
  ).slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-12 md:py-16 space-y-12 animate-enter">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-[13.5px] font-medium text-secondary hover:text-ink transition-colors duration-150"
        >
          <ArrowLeft size={15} strokeWidth={1.6} />
          <span>Back to Projects</span>
        </Link>
        <span className="font-mono text-[12px] text-muted tabular-nums">
          {project.tier === "flagship" ? "Flagship Case Study" : "Archive Entry"} ·{" "}
          {project.year}
        </span>
      </div>

      {/* Hero Header */}
      <header className="space-y-5 pb-8 border-b border-hairline">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-[6px] bg-raised border border-hairline font-mono text-[12px] text-secondary">
            {project.category}
          </span>
          <span className="font-mono text-[12px] text-muted">
            {project.period}
          </span>
          {project.award && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-accent-soft border border-accent-border font-mono text-[12px] text-accent font-medium">
              <Award size={13} strokeWidth={1.6} />
              <span>
                {project.award.placement} · {project.award.event} ({project.award.host})
              </span>
            </span>
          )}
        </div>

        <div className="space-y-3">
          <h1 className="font-serif text-[34px] md:text-[48px] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
            {project.title}
          </h1>
          <p className="text-[17px] md:text-[19px] font-medium text-secondary leading-snug">
            {project.subtitle}
          </p>
          <p className="text-[15.5px] leading-[1.68] text-secondary pt-1">
            {project.summary}
          </p>
        </div>

        {/* Links */}
        {(project.links.live || project.links.liveSecondary || project.links.github) && (
          <div className="flex flex-wrap gap-3 pt-2">
            {project.links.live && (
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-[8px] bg-ink text-page text-[14px] font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity duration-150"
              >
                <span>Open Live Demo</span>
                <ExternalLink size={14} strokeWidth={1.6} />
              </a>
            )}
            {project.links.liveSecondary && (
              <a
                href={project.links.liveSecondary.url}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-[8px] bg-accent text-page text-[14px] font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity duration-150"
              >
                <span>{project.links.liveSecondary.label}</span>
                <ExternalLink size={14} strokeWidth={1.6} />
              </a>
            )}
            {project.links.github && (
              <a
                href={project.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-[8px] bg-card border border-strong text-ink text-[14px] font-medium inline-flex items-center gap-2 hover:bg-raised transition-colors duration-150"
              >
                <span>View Repository</span>
                <ArrowUpRight size={15} strokeWidth={1.6} className="text-muted" />
              </a>
            )}
          </div>
        )}
      </header>

      {/* Key Metrics Strip */}
      {project.metrics.length > 0 && (
        <section aria-label="Key metrics">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {project.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-[12px] bg-card border border-hairline p-4"
              >
                <p className="font-mono text-[11px] text-muted">{metric.label}</p>
                <p className="font-mono text-[16px] md:text-[18px] font-medium text-ink tabular-nums mt-1">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Primary Visual */}
      <section aria-label="Project visual">
        <div className="rounded-[16px] bg-card border border-hairline p-3 md:p-4">
          <ProjectVisual
            project={project}
            priority
            aspectClass="aspect-[16/9]"
            sizes="(max-width: 1024px) 100vw, 840px"
          />
        </div>
      </section>

      {/* Visual Gallery */}
      {project.gallery && project.gallery.length > 1 && (
        <section className="space-y-4">
          <span className="font-mono text-[12px] text-muted block">
            Visual Gallery &amp; Screens
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {project.gallery.map((item) => (
              <figure
                key={item.src}
                className="rounded-[12px] bg-card border border-hairline p-2.5 space-y-2"
              >
                <div className="relative w-full aspect-[16/10] rounded-[8px] overflow-hidden border border-hairline bg-raised">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, 400px"
                    className="object-cover object-top"
                  />
                </div>
                {item.caption && (
                  <figcaption className="px-1 text-[12.5px] text-secondary">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Case Study Sections */}
      <div className="space-y-10">
        <section className="space-y-3">
          <span className="font-mono text-[12px] text-muted block">
            01 · Problem Context
          </span>
          <h2 className="font-serif text-[24px] font-medium text-ink">
            Why this problem mattered
          </h2>
          <p className="text-[15.5px] leading-[1.7] text-secondary">
            {project.problem}
          </p>
        </section>

        <section className="space-y-3 pt-6 border-t border-hairline">
          <span className="font-mono text-[12px] text-muted block">
            02 · Architecture &amp; Methodology
          </span>
          <h2 className="font-serif text-[24px] font-medium text-ink">
            How it was engineered
          </h2>
          <p className="text-[15.5px] leading-[1.7] text-secondary">
            {project.approach}
          </p>
        </section>

        <section className="space-y-4 pt-6 border-t border-hairline">
          <span className="font-mono text-[12px] text-muted block">
            03 · Verified Impact &amp; Results
          </span>
          <h2 className="font-serif text-[24px] font-medium text-ink">
            Measured outcomes
          </h2>
          <ul className="space-y-2.5 text-[15px] leading-[1.65] text-secondary">
            {project.impact.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0 mt-[9px]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {project.honestBoundary && (
          <section className="rounded-[14px] bg-raised border border-strong p-5 space-y-2">
            <div className="flex items-center gap-2 text-accent font-mono text-[12px] font-medium">
              <ShieldAlert size={15} strokeWidth={1.6} />
              <span>04 · Scope &amp; Honesty Boundaries</span>
            </div>
            <p className="text-[14px] leading-[1.65] text-secondary">
              {project.honestBoundary}
            </p>
          </section>
        )}

        <section className="space-y-4 pt-6 border-t border-hairline">
          <span className="font-mono text-[12px] text-muted block">
            Domains &amp; Technical Stack
          </span>
          <div className="flex flex-wrap gap-2">
            {project.domains.map((d) => (
              <span
                key={d}
                className="px-3 py-1 rounded-[7px] bg-accent-soft border border-accent-border font-mono text-[12px] text-accent font-medium"
              >
                {d}
              </span>
            ))}
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-[7px] bg-card border border-hairline font-mono text-[12px] text-ink"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Related Projects */}
      {related.length > 0 && (
        <section className="pt-10 border-t border-hairline space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-[22px] font-medium text-ink">
              Related work
            </h2>
            <Link
              href="/projects"
              className="text-[13px] font-medium text-accent hover:underline inline-flex items-center gap-1"
            >
              <span>All projects</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={`/projects/${rel.slug}`}
                className="group rounded-[12px] bg-card border border-hairline hover:border-strong p-4 flex flex-col justify-between gap-2 transition-colors duration-150"
              >
                <div className="space-y-1.5">
                  <span className="font-mono text-[11px] text-muted">
                    {rel.category} · {rel.year}
                  </span>
                  <h3 className="text-[14.5px] font-medium text-ink group-hover:text-accent transition-colors duration-150 line-clamp-2">
                    {rel.title}
                  </h3>
                </div>
                <span className="text-[12px] font-mono text-secondary inline-flex items-center gap-1 pt-2">
                  <span>View</span>
                  <ArrowRight size={12} strokeWidth={1.5} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
