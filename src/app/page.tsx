import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import IndexListCarousel from "@/components/ui/index-list-carousel";
import { OrbitHero } from "@/components/ui/orbit-cards-hero";
import { SuiseiStarMark } from "@/components/ui/suisei-star-mark";
import { PROFILE } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { getPortfolioStats } from "@/data/stats";

export default function Home() {
  const stats = getPortfolioStats();
  const flagships = PROJECTS.filter((p) => p.tier === "flagship").sort(
    (a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99)
  );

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

      {/* Flagship Showcase (All 12 Categorized) + Compact Star Directory */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-hairline space-y-14">
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-[12px] text-accent inline-flex items-center gap-1.5">
                <SuiseiStarMark size={12} className="text-accent shrink-0" />
                <span>CAT-02 · Flagship showcase ({flagships.length})</span>
              </span>
              <h2 className="font-display text-[28px] md:text-[36px] font-medium text-ink leading-tight tracking-[-0.02em]">
                Lead engineering &amp;{" "}
                <span className="font-normal text-secondary">
                  competition work
                </span>
              </h2>
            </div>

            <Link
              href="/projects#full-archive"
              className="h-9 px-4 rounded-[8px] bg-card border border-hairline hover:border-strong text-[13px] font-medium text-ink inline-flex items-center gap-1.5 w-fit transition-colors duration-150 shrink-0"
            >
              <span>Browse full archive ({stats.totalProjects})</span>
              <ArrowRight size={14} strokeWidth={1.5} className="text-muted" />
            </Link>
          </div>

          <IndexListCarousel
            projects={flagships}
            label="Flagship Index"
            mode="full"
            showCategoryFilter
            groupByCategory
            autoplay={6000}
            ariaLabel="Flagship projects showcase"
          />
        </div>

        {/* Compact 4-Column Star Directory */}
        <div className="pt-10 border-t border-hairline space-y-5">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[12px] text-muted inline-flex items-center gap-1.5">
              <SuiseiStarMark size={10} className="text-accent shrink-0" />
              <span>CAT-03 · Star directory</span>
            </span>
            <span className="font-mono text-[11.5px] text-muted tabular-nums">
              04 Sections
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {indexLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-[14px] bg-card border border-hairline hover:border-strong p-4 flex flex-col justify-between gap-4 transition-colors duration-150"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11.5px] text-accent tabular-nums">
                    {item.index}
                  </span>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    className="text-muted group-hover:text-ink transition-colors duration-150 shrink-0"
                  />
                </div>
                <div className="space-y-1 min-w-0">
                  <p className="text-[15px] font-medium text-ink group-hover:text-accent transition-colors duration-150">
                    {item.title}
                  </p>
                  <p className="text-[12.5px] text-muted line-clamp-2">
                    {item.meta}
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
