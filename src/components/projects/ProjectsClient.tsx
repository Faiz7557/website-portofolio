"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  ExternalLink,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { getPortfolioStats } from "@/data/stats";
import type { DomainTag, Project, ProjectCategory } from "@/data/types";
import ProjectVisual from "./ProjectVisual";

const CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "Competition",
  "Industry & Thesis",
  "Teaching",
  "Tooling",
  "Academic",
];

const DOMAINS: ("All" | DomainTag)[] = [
  "All",
  "Applied ML",
  "GeoAI & Spatial",
  "Interactive Systems",
  "NLP & Graph",
  "Reinforcement Learning",
  "Data Engineering",
  "Data Storytelling",
];

type SortOption = "featured" | "newest" | "awards";

const AWARD_WEIGHT: Record<string, number> = {
  "1st": 6,
  "2nd": 5,
  "3rd": 4,
  honorable: 3,
  finalist: 2,
  semifinalist: 2,
  rank: 1,
  selection: 1,
};

function sortProjects(items: Project[], sortBy: SortOption): Project[] {
  return [...items].sort((a, b) => {
    if (sortBy === "newest") {
      if (b.year !== a.year) return b.year - a.year;
      return (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999);
    }
    if (sortBy === "awards") {
      const wa = a.award ? (AWARD_WEIGHT[a.award.tier] ?? 0) : 0;
      const wb = b.award ? (AWARD_WEIGHT[b.award.tier] ?? 0) : 0;
      if (wb !== wa) return wb - wa;
      if (b.year !== a.year) return b.year - a.year;
      return (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999);
    }
    // featured
    const fa = a.featuredOrder ?? 999;
    const fb = b.featuredOrder ?? 999;
    if (fa !== fb) return fa - fb;
    if (b.year !== a.year) return b.year - a.year;
    return a.title.localeCompare(b.title);
  });
}

export default function ProjectsClient() {
  const stats = useMemo(() => getPortfolioStats(), []);
  const flagships = useMemo(
    () =>
      PROJECTS.filter((p) => p.tier === "flagship").sort(
        (a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99)
      ),
    []
  );

  const years = useMemo(
    () => Array.from(new Set(PROJECTS.map((p) => p.year))).sort((a, b) => b - a),
    []
  );

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | ProjectCategory>("All");
  const [domain, setDomain] = useState<"All" | DomainTag>("All");
  const [year, setYear] = useState<"All" | number>("All");
  const [liveOnly, setLiveOnly] = useState(false);
  const [awardedOnly, setAwardedOnly] = useState(false);
  const [includeFlagshipsInArchive, setIncludeFlagshipsInArchive] =
    useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const hasActiveFilter =
    search.trim() !== "" ||
    category !== "All" ||
    domain !== "All" ||
    year !== "All" ||
    liveOnly ||
    awardedOnly ||
    includeFlagshipsInArchive;

  const filteredArchive = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base =
      hasActiveFilter || includeFlagshipsInArchive
        ? PROJECTS
        : PROJECTS.filter((p) => p.tier === "archive");

    const filtered = base.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (domain !== "All" && !p.domains.includes(domain)) return false;
      if (year !== "All" && p.year !== year) return false;
      if (liveOnly && !p.links.live) return false;
      if (awardedOnly && !p.award) return false;
      if (q) {
        const hay = [
          p.title,
          p.subtitle,
          p.summary,
          p.category,
          ...p.techStack,
          ...p.domains,
          p.award?.event ?? "",
          p.award?.placement ?? "",
          p.award?.host ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return sortProjects(filtered, sortBy);
  }, [
    search,
    category,
    domain,
    year,
    liveOnly,
    awardedOnly,
    includeFlagshipsInArchive,
    hasActiveFilter,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setDomain("All");
    setYear("All");
    setLiveOnly(false);
    setAwardedOnly(false);
    setIncludeFlagshipsInArchive(false);
    setSortBy("featured");
  };

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 md:py-16 space-y-16 animate-enter">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-hairline">
        <div className="max-w-2xl space-y-4">
          <span className="font-mono text-[12px] text-muted block">
            03 / Projects &amp; Systems
          </span>
          <h1 className="font-serif text-[36px] md:text-[52px] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
            Engineered systems &amp;{" "}
            <span className="italic font-normal text-secondary">
              research archive
            </span>
          </h1>
          <p className="text-[16px] leading-[1.6] text-secondary">
            {stats.flagshipCount} flagship builds spanning industrial ML, GeoAI
            spatial analytics, Deep RL thesis work, and teaching systems — backed
            by a searchable archive of {stats.totalProjects} verified works.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <div className="rounded-[10px] bg-card border border-hairline px-3.5 py-2.5">
            <p className="font-mono text-[18px] font-medium text-ink tabular-nums">
              {stats.flagshipCount}
            </p>
            <p className="text-[11px] text-muted mt-0.5">Flagship builds</p>
          </div>
          <div className="rounded-[10px] bg-card border border-hairline px-3.5 py-2.5">
            <p className="font-mono text-[18px] font-medium text-accent tabular-nums">
              {stats.externalPodiums}
            </p>
            <p className="text-[11px] text-muted mt-0.5">External podiums</p>
          </div>
          <div className="rounded-[10px] bg-card border border-hairline px-3.5 py-2.5">
            <p className="font-mono text-[18px] font-medium text-ink tabular-nums">
              {stats.liveDemoCount}
            </p>
            <p className="text-[11px] text-muted mt-0.5">Live web demos</p>
          </div>
        </div>
      </header>

      {/* Section 1: 12 Flagship Showcase */}
      <section aria-label="Flagship systems" className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="font-mono text-[12px] text-accent inline-flex items-center gap-1.5">
              <Sparkles size={13} strokeWidth={1.6} />
              <span>01 · Flagship Showcase ({flagships.length})</span>
            </span>
            <h2 className="font-serif text-[28px] md:text-[34px] font-medium text-ink leading-tight">
              Selected engineering &amp; winning work
            </h2>
            <p className="text-[14px] text-secondary max-w-2xl">
              Industry internships, Undergraduate Thesis (DRL), national podium
              champions, and teaching labs — excluding student coursework.
            </p>
          </div>
          <a
            href="#full-archive"
            className="h-9 px-3.5 rounded-[8px] bg-card border border-hairline hover:bg-raised text-[13px] font-medium text-ink inline-flex items-center gap-1.5 w-fit transition-colors duration-150"
          >
            <span>Browse full archive</span>
            <ArrowRight size={14} strokeWidth={1.5} className="text-muted" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {flagships.map((project, idx) => (
            <article
              key={project.slug}
              className="group rounded-[16px] bg-card border border-hairline hover:border-strong p-5 flex flex-col gap-4 transition-colors duration-150"
            >
              <Link href={`/projects/${project.slug}`} className="block">
                <ProjectVisual project={project} priority={idx < 4} />
              </Link>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-mono">
                <span className="text-muted">{project.category}</span>
                {project.award ? (
                  <span className="inline-flex items-center gap-1.5 text-accent font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                    {project.award.placement} · {project.award.event}
                  </span>
                ) : (
                  <span className="text-muted tabular-nums">{project.period}</span>
                )}
              </div>

              <div className="space-y-2">
                <Link href={`/projects/${project.slug}`}>
                  <h3 className="font-serif text-[22px] font-medium text-ink leading-snug group-hover:text-accent transition-colors duration-150">
                    {project.title}
                  </h3>
                </Link>
                <p className="text-[13.5px] font-medium text-secondary">
                  {project.subtitle}
                </p>
                <p className="text-[14px] leading-[1.6] text-secondary line-clamp-3">
                  {project.summary}
                </p>
              </div>

              {/* Key Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {project.metrics.slice(0, 3).map((m) => (
                  <div
                    key={m.label}
                    className="rounded-[8px] bg-raised border border-hairline px-2.5 py-2 min-w-0"
                  >
                    <p className="font-mono text-[10.5px] text-muted truncate">
                      {m.label}
                    </p>
                    <p className="font-mono text-[13px] font-medium text-ink tabular-nums truncate mt-0.5">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Tech tags */}
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-[6px] bg-page border border-hairline font-mono text-[11px] text-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action Row */}
              <div className="mt-auto pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/projects/${project.slug}`}
                  className="text-[13.5px] font-medium text-ink hover:text-accent inline-flex items-center gap-1.5 transition-colors duration-150"
                >
                  <span>Read case study</span>
                  <ArrowRight size={14} strokeWidth={1.6} />
                </Link>

                <div className="flex items-center gap-2">
                  {project.links.live && (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-2.5 rounded-[7px] bg-ink text-page text-[12px] font-medium inline-flex items-center gap-1 hover:opacity-90 transition-opacity duration-150"
                    >
                      <span>Live</span>
                      <ExternalLink size={12} strokeWidth={1.6} />
                    </a>
                  )}
                  {project.links.github && (
                    <a
                      href={project.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-2.5 rounded-[7px] bg-raised border border-hairline text-ink text-[12px] font-medium inline-flex items-center gap-1 hover:border-strong transition-colors duration-150"
                    >
                      <span>Repo</span>
                      <ArrowUpRight size={12} strokeWidth={1.6} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 2: Searchable & Multi-Filter Archive */}
      <section
        id="full-archive"
        className="pt-14 border-t border-hairline space-y-8 scroll-mt-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="font-mono text-[12px] text-muted block">
              02 · Filterable Archive
            </span>
            <h2 className="font-serif text-[28px] md:text-[34px] font-medium text-ink leading-tight">
              All competitions, tooling &amp; academic capstones
            </h2>
            <p className="text-[14px] text-secondary max-w-2xl">
              Search or filter across live deployed contest apps, open-source
              tooling, earlier national podiums, and academic course capstones.
            </p>
          </div>
          <p className="font-mono text-[12px] text-muted tabular-nums shrink-0">
            Showing {filteredArchive.length} of{" "}
            {hasActiveFilter || includeFlagshipsInArchive
              ? PROJECTS.length
              : stats.archiveCount}{" "}
            projects
          </p>
        </div>

        {/* Multi-Filter Controls */}
        <div className="rounded-[14px] bg-card border border-hairline p-4 md:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search
                size={15}
                strokeWidth={1.6}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, stack, event, or host..."
                aria-label="Search projects"
                className="w-full h-10 pl-9 pr-3 rounded-[8px] bg-page border border-hairline focus:border-accent text-[13.5px] text-ink placeholder:text-muted outline-none"
              />
            </div>

            {/* Domain Select */}
            <div className="md:col-span-3">
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value as "All" | DomainTag)}
                aria-label="Filter by domain"
                className="w-full h-10 px-3 rounded-[8px] bg-page border border-hairline focus:border-accent text-[13.5px] text-ink outline-none cursor-pointer"
              >
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d === "All" ? "All Domains" : d}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Select */}
            <div className="md:col-span-2">
              <select
                value={String(year)}
                onChange={(e) =>
                  setYear(
                    e.target.value === "All" ? "All" : Number(e.target.value)
                  )
                }
                aria-label="Filter by year"
                className="w-full h-10 px-3 rounded-[8px] bg-page border border-hairline focus:border-accent text-[13.5px] text-ink outline-none cursor-pointer"
              >
                <option value="All">All Years</option>
                {years.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Select */}
            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort projects"
                className="w-full h-10 px-3 rounded-[8px] bg-page border border-hairline focus:border-accent text-[13.5px] text-ink outline-none cursor-pointer"
              >
                <option value="featured">Featured Order</option>
                <option value="newest">Newest First</option>
                <option value="awards">Awards First</option>
              </select>
            </div>
          </div>

          {/* Category Pills + Quick Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-hairline">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-8 px-3 rounded-[7px] text-[12.5px] transition-colors duration-150 cursor-pointer ${
                      active
                        ? "bg-ink text-page font-medium"
                        : "bg-page border border-hairline text-secondary hover:text-ink hover:bg-raised"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLiveOnly((v) => !v)}
                aria-pressed={liveOnly}
                className={`h-8 px-3 rounded-[7px] text-[12px] font-mono inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                  liveOnly
                    ? "bg-accent text-page font-medium"
                    : "bg-page border border-hairline text-secondary hover:text-ink"
                }`}
              >
                <ExternalLink size={12} strokeWidth={1.6} />
                <span>Live Demo Only</span>
              </button>

              <button
                type="button"
                onClick={() => setAwardedOnly((v) => !v)}
                aria-pressed={awardedOnly}
                className={`h-8 px-3 rounded-[7px] text-[12px] font-mono inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                  awardedOnly
                    ? "bg-accent text-page font-medium"
                    : "bg-page border border-hairline text-secondary hover:text-ink"
                }`}
              >
                <Award size={12} strokeWidth={1.6} />
                <span>Awarded Only</span>
              </button>

              <button
                type="button"
                onClick={() => setIncludeFlagshipsInArchive((v) => !v)}
                aria-pressed={includeFlagshipsInArchive}
                className={`h-8 px-3 rounded-[7px] text-[12px] font-mono transition-colors duration-150 cursor-pointer ${
                  includeFlagshipsInArchive
                    ? "bg-raised border border-strong text-ink font-medium"
                    : "bg-page border border-hairline text-secondary hover:text-ink"
                }`}
              >
                Include Flagships
              </button>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-8 px-2.5 rounded-[7px] text-[12px] text-muted hover:text-ink inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={12} strokeWidth={1.6} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Archive Grid */}
        {filteredArchive.length === 0 ? (
          <div className="rounded-[14px] bg-card border border-hairline p-10 text-center space-y-3">
            <p className="text-[16px] font-medium text-ink">
              No projects match those filters
            </p>
            <p className="text-[14px] text-secondary">
              Try clearing your search term or resetting the active category and
              toggle filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="h-9 px-4 rounded-[8px] bg-ink text-page text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={13} strokeWidth={1.6} />
              <span>Reset all filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredArchive.map((item) => (
              <article
                key={item.slug}
                className="group rounded-[14px] bg-card border border-hairline hover:border-strong p-4 flex flex-col transition-colors duration-150"
              >
                <Link href={`/projects/${item.slug}`} className="block mb-4">
                  <ProjectVisual
                    project={item}
                    aspectClass="aspect-[4/3]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 360px"
                  />
                </Link>

                <div className="flex items-center justify-between gap-2 mb-2 text-[11.5px] font-mono">
                  {item.award ? (
                    <span className="inline-flex items-center gap-1.5 text-accent font-medium truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                      {item.award.placement}
                    </span>
                  ) : (
                    <span className="text-muted truncate">{item.category}</span>
                  )}
                  <span className="text-muted tabular-nums shrink-0">
                    {item.year}
                  </span>
                </div>

                <Link href={`/projects/${item.slug}`}>
                  <h3 className="text-[16px] font-medium text-ink leading-snug line-clamp-2 group-hover:text-accent transition-colors duration-150 mb-1.5">
                    {item.title}
                  </h3>
                </Link>
                <p className="text-[13px] text-secondary line-clamp-2 mb-4">
                  {item.subtitle}
                </p>

                <div className="mt-auto pt-3 border-t border-hairline flex items-center justify-between gap-2 text-[12px]">
                  <Link
                    href={`/projects/${item.slug}`}
                    className="font-medium text-ink hover:text-accent inline-flex items-center gap-1 transition-colors duration-150"
                  >
                    <span>Details</span>
                    <ArrowRight size={13} strokeWidth={1.5} />
                  </Link>

                  <div className="flex items-center gap-2 text-muted">
                    {item.links.live && (
                      <a
                        href={item.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[11.5px] text-accent hover:underline inline-flex items-center gap-1"
                      >
                        <span>Live</span>
                        <ExternalLink size={11} strokeWidth={1.6} />
                      </a>
                    )}
                    {item.links.github && (
                      <a
                        href={item.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[11.5px] text-secondary hover:text-ink inline-flex items-center gap-1"
                      >
                        <span>Code</span>
                        <ArrowUpRight size={11} strokeWidth={1.6} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      <section className="pt-10 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-[24px] md:text-[28px] font-medium text-ink">
            Want the full methodology or code walkthrough?
          </h2>
          <p className="text-[14px] text-secondary mt-1">
            Open to Data Scientist, Applied ML, and AI Systems Engineering
            opportunities (Graduating Aug 2027).
          </p>
        </div>
        <Link
          href="/contact"
          className="h-11 px-5 rounded-[10px] bg-ink text-page text-[14px] font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity duration-150 shrink-0 w-fit"
        >
          <span>Get in touch</span>
          <ArrowUpRight size={15} strokeWidth={1.5} />
        </Link>
      </section>
    </div>
  );
}
