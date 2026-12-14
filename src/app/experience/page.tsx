import type { Metadata } from "next";
import { Briefcase, Wrench } from "lucide-react";
import ExperienceShowcaseClient from "@/components/experience/ExperienceShowcaseClient";
import StatsBento, { type DomainBarItem } from "@/components/ui/stats-bento";
import { SuiseiStarMark } from "@/components/ui/suisei-star-mark";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";
import { SKILL_GROUPS } from "@/data/skills";
import { getPortfolioStats } from "@/data/stats";
import type { DomainTag } from "@/data/types";

export const metadata: Metadata = {
  title: "Experience & Stack",
  description:
    "Industry internships (PT SPIL, AirNav Indonesia), 3 FTMM UNAIR Teaching Assistantships, IRIS Unair R&D Director, BEM FTMM Inspectorate General, and 2026 technical stack.",
};

const DOMAIN_META: { tag: DomainTag; shortLabel: string; groupId: string }[] = [
  { tag: "Applied ML", shortLabel: "ML", groupId: "ml-rl" },
  { tag: "Interactive Systems", shortLabel: "Sys", groupId: "fullstack-ai" },
  { tag: "Data Storytelling", shortLabel: "Viz", groupId: "eval-tooling" },
  { tag: "GeoAI & Spatial", shortLabel: "Geo", groupId: "geo-econ" },
  { tag: "Data Engineering", shortLabel: "Eng", groupId: "fullstack-ai" },
  { tag: "NLP & Graph", shortLabel: "NLP", groupId: "nlp-graph" },
  { tag: "Reinforcement Learning", shortLabel: "DRL", groupId: "ml-rl" },
];

export default function ExperiencePage() {
  const stats = getPortfolioStats();
  const totalSkills = SKILL_GROUPS.reduce((acc, g) => acc + g.items.length, 0);
  const githubRepoCount = PROJECTS.filter((p) => Boolean(p.links.github)).length;

  const domainDistribution: DomainBarItem[] = DOMAIN_META.map((meta) => ({
    label: meta.tag,
    shortLabel: meta.shortLabel,
    count: PROJECTS.filter((p) => p.domains.includes(meta.tag)).length,
    groupId: meta.groupId,
  }));

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 md:py-16 space-y-16 animate-enter">
      {/* Header */}
      <header className="max-w-3xl space-y-4 pb-8 border-b border-hairline">
        <div className="flex flex-wrap items-center gap-2.5 text-muted">
          <Briefcase size={16} strokeWidth={1.5} className="text-accent" />
          <span className="font-mono text-[12px]">02 / Experience</span>
          <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-accent-border bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] text-accent">
            <SuiseiStarMark size={10} className="text-accent shrink-0" />
            <span>Starlight Constellation</span>
          </span>
        </div>
        <h1 className="font-display text-[36px] md:text-[52px] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
          Industry, teaching &amp;{" "}
          <span className="font-normal text-secondary">
            research leadership
          </span>
        </h1>
        <p className="text-[16px] leading-[1.6] text-secondary">
          {stats.internshipCount} industry internships (PT SPIL &amp; AirNav
          Indonesia), {stats.teachingCoursesCount} Teaching Assistantships at FTMM
          UNAIR, and leadership spanning 28 R&amp;D members and 119 student
          government staff.
        </p>
      </header>

      {/* Concurrent Career Lanes + Anavafest-Style Suisei Constellation Timeline */}
      <ExperienceShowcaseClient experiences={EXPERIENCES} />

      {/* 2026 Quantified Technical Stack Bento */}
      <section className="pt-12 border-t border-hairline space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted">
            <Wrench size={16} strokeWidth={1.5} className="text-accent" />
            <span className="font-mono text-[12px]">
              03 / Technical Stack (2026)
            </span>
          </div>
          <h2 className="font-display text-[28px] md:text-[32px] font-medium text-ink">
            Tools, frameworks &amp;{" "}
            <span className="font-normal text-secondary">
              quantified depth
            </span>
          </h2>
          <p className="max-w-2xl text-[14.5px] text-secondary">
            Every skill below is grounded in shipped repositories, production
            internships, or national podium deliverables — click any domain bar
            to spotlight its engineering stack.
          </p>
        </div>

        <StatsBento
          domainDistribution={domainDistribution}
          groups={SKILL_GROUPS}
          summary={{
            totalProjects: stats.totalProjects,
            totalSkills,
            externalPodiums: stats.externalPodiums,
            firstPlaces: stats.firstPlaces,
            secondPlaces: stats.secondPlaces,
            thirdPlaces: stats.thirdPlaces,
            liveDemoCount: stats.liveDemoCount,
            githubRepoCount,
            internships: stats.internshipCount,
            teachingCourses: stats.teachingCoursesCount,
          }}
        />
      </section>
    </div>
  );
}
