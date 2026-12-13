import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ProjectVisual from "@/components/projects/ProjectVisual";
import { OrbitHero } from "@/components/ui/orbit-cards-hero";
import { PROFILE } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { getPortfolioStats } from "@/data/stats";

export default function Home() {
  const stats = getPortfolioStats();
  const topHighlight = PROJECTS.find((p) => p.slug === "spil-maritime-drl");
  const secondaryHighlights = [
    PROJECTS.find((p) => p.slug === "caliber-sparekit-plantpulse"),
    PROJECTS.find((p) => p.slug === "poisson-tabat-peatland"),
    PROJECTS.find((p) => p.slug === "airnav-aviation-analytics"),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));

  const indexLinks = [
    {
      index: "01",
      title: "Profile & verified honors",
      meta: `Universitas Airlangga · GPA ${PROFILE.gpa} · ${stats.externalPodiums} Podiums (${stats.firstPlaces}× 1st)`,
      href: "/profile",
    },
    {
      index: "02",
      title: "Experience & technical stack",
      meta: `PT SPIL · AirNav Indonesia · ${stats.teachingCoursesCount}× FTMM TA · IRIS R&D Director`,
      href: "/experience",
    },
    {
      index: "03",
      title: "Systems & research archive",
      meta: `${stats.flagshipCount} Flagship Builds · ${stats.totalProjects} Total Works · ${stats.liveDemoCount} Live Demos`,
      href: "/projects",
    },
    {
      index: "04",
      title: "Contact & links",
      meta: "Graduating Aug 2027 · GitHub · LinkedIn · Kaggle · Email",
      href: "/contact",
    },
  ];

  return (
    <div className="w-full min-w-0">
      <OrbitHero ringSeconds={52} />

      {/* Selected Flagships & Directory */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-hairline space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Lead Featured Work (SPIL Game + Thesis DRL) */}
          {topHighlight && (
            <div className="lg:col-span-7 min-w-0">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[12px] text-accent">
                  02 · Lead thesis &amp; internship work
                </span>
                <Link
                  href={`/projects/${topHighlight.slug}`}
                  className="text-[13px] font-medium text-accent hover:underline inline-flex items-center gap-1"
                >
                  <span>Open case study</span>
                  <ArrowUpRight size={14} strokeWidth={1.5} />
                </Link>
              </div>

              <Link
                href={`/projects/${topHighlight.slug}`}
                className="group block rounded-[16px] bg-card border border-hairline hover:border-strong transition-colors duration-150 p-3.5"
              >
                <ProjectVisual
                  project={topHighlight}
                  aspectClass="aspect-[16/9]"
                  sizes="(max-width: 1024px) 100vw, 640px"
                />
                <div className="px-2 pt-4 pb-2 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-[20px] md:text-[22px] font-medium text-ink group-hover:text-accent transition-colors duration-150">
                      {topHighlight.title}
                    </h2>
                    <p className="text-[14px] text-secondary mt-1 line-clamp-2">
                      {topHighlight.summary}
                    </p>
                  </div>
                  <span className="font-mono text-[12px] text-muted tabular-nums shrink-0 pt-1">
                    {topHighlight.period}
                  </span>
                </div>
              </Link>
            </div>
          )}

          {/* Right: Site Directory */}
          <div className="lg:col-span-5 min-w-0">
            <div className="mb-4">
              <span className="font-mono text-[12px] text-muted">
                03 · Index
              </span>
            </div>
            <div className="rounded-[16px] bg-card border border-hairline divide-y divide-hairline overflow-hidden">
              {indexLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-raised/70 transition-colors duration-150"
                >
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <span className="font-mono text-[12px] text-accent tabular-nums pt-0.5 shrink-0">
                      {item.index}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium text-ink">
                        {item.title}
                      </p>
                      <p className="text-[13px] text-muted truncate mt-0.5">
                        {item.meta}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.5}
                    className="text-muted group-hover:text-ink transition-colors duration-150 shrink-0"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Secondary Flagship Strip */}
        <div className="pt-8 border-t border-hairline space-y-5">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[12px] text-muted">
              04 · More Flagship Systems
            </span>
            <Link
              href="/projects"
              className="text-[13px] font-medium text-ink hover:text-accent inline-flex items-center gap-1 transition-colors duration-150"
            >
              <span>Explore all {stats.flagshipCount} flagships</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {secondaryHighlights.map((item) => (
              <Link
                key={item.slug}
                href={`/projects/${item.slug}`}
                className="group rounded-[14px] bg-card border border-hairline hover:border-strong p-4 flex flex-col gap-3 transition-colors duration-150"
              >
                <ProjectVisual
                  project={item}
                  aspectClass="aspect-[16/10]"
                  sizes="(max-width: 768px) 100vw, 360px"
                />
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-accent font-medium truncate">
                      {item.award ? item.award.placement : item.category}
                    </span>
                    <span className="text-muted tabular-nums shrink-0">
                      {item.year}
                    </span>
                  </div>
                  <h3 className="text-[15.5px] font-medium text-ink group-hover:text-accent transition-colors duration-150 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-[13px] text-secondary line-clamp-2">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
