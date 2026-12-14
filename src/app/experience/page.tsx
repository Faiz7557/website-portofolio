import type { Metadata } from "next";
import { Briefcase, Wrench } from "lucide-react";
import ExperienceShowcaseClient from "@/components/experience/ExperienceShowcaseClient";
import { TechLogoGroup } from "@/components/ui/tech-logo";
import { EXPERIENCES } from "@/data/experience";
import { SKILL_GROUPS } from "@/data/skills";
import { getPortfolioStats } from "@/data/stats";

export const metadata: Metadata = {
  title: "Experience & Stack",
  description:
    "Industry internships (PT SPIL, AirNav Indonesia), 3 FTMM UNAIR Teaching Assistantships, IRIS Unair R&D Director, BEM FTMM Inspectorate General, and 2026 technical stack.",
};

export default function ExperiencePage() {
  const stats = getPortfolioStats();

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 md:py-16 space-y-16 animate-enter">
      {/* Header */}
      <header className="max-w-3xl space-y-4 pb-8 border-b border-hairline">
        <div className="flex flex-wrap items-center gap-2.5 text-muted">
          <Briefcase
            size={16}
            strokeWidth={1.5}
            className="text-[#1E66E0] dark:text-[#E2C275]"
          />
          <span className="font-mono text-[12px]">02 / Experience</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#1E66E0]/25 bg-[#1E66E0]/8 px-2.5 py-0.5 font-mono text-[10.5px] text-[#1E66E0] dark:border-[#E2C275]/30 dark:bg-[#E2C275]/10 dark:text-[#E2C275]">
            <span aria-hidden="true">✦</span>
            <span>Starlight Constellation</span>
          </span>
        </div>
        <h1 className="font-serif text-[36px] md:text-[52px] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
          Industry, teaching &amp;{" "}
          <span className="italic font-normal text-secondary">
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

      {/* 2026 Technical Stack */}
      <section className="pt-12 border-t border-hairline space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted">
            <Wrench
              size={16}
              strokeWidth={1.5}
              className="text-[#1E66E0] dark:text-[#E2C275]"
            />
            <span className="font-mono text-[12px]">
              03 / Technical Stack (2026)
            </span>
          </div>
          <h2 className="font-serif text-[28px] md:text-[32px] font-medium text-ink">
            Tools, frameworks &amp; methods
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-[14px] bg-card border border-hairline hover:border-[#1E66E0]/35 dark:hover:border-[#E2C275]/35 transition-colors duration-200 p-6 space-y-4"
            >
              <div className="border-b border-hairline pb-3 space-y-1">
                <h3 className="flex items-center gap-2 text-[16px] font-medium text-ink">
                  <span
                    aria-hidden="true"
                    className="text-[11px] text-[#1E66E0] dark:text-[#E2C275]"
                  >
                    ✦
                  </span>
                  <span>{group.title}</span>
                </h3>
                <p className="text-[13px] text-muted">{group.description}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <div
                    key={skill.name}
                    title={skill.detail}
                    className="px-3 py-1.5 rounded-[8px] bg-raised border border-hairline text-[13px] text-ink inline-flex items-center gap-2"
                  >
                    <TechLogoGroup text={skill.name} size={16} max={3} />
                    <span className="font-medium">{skill.name}</span>
                    {skill.detail && (
                      <span className="hidden sm:inline font-mono text-[11px] text-muted">
                        · {skill.detail}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
