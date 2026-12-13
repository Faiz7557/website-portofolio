import type { Metadata } from "next";
import Image from "next/image";
import { Briefcase, GraduationCap, Users, Wrench } from "lucide-react";
import { EXPERIENCES } from "@/data/experience";
import { SKILL_GROUPS } from "@/data/skills";
import { getPortfolioStats } from "@/data/stats";
import type { ExperienceTrack } from "@/data/types";

export const metadata: Metadata = {
  title: "Experience & Stack",
  description:
    "Industry internships (PT SPIL, AirNav Indonesia), 3 FTMM UNAIR Teaching Assistantships, IRIS Unair R&D Director, BEM FTMM Inspectorate General, and 2026 technical stack.",
};

const TRACK_CONFIG: {
  track: ExperienceTrack;
  eyebrow: string;
  heading: string;
  subtitle: string;
  icon: typeof Briefcase;
}[] = [
  {
    track: "industry",
    eyebrow: "01 · Industry Internships",
    heading: "Production engineering & applied ML",
    subtitle:
      "6-month AI & Data Science internship with Deep RL thesis work at PT SPIL, plus PKL software & analytics engineering at AirNav Indonesia.",
    icon: Briefcase,
  },
  {
    track: "teaching",
    eyebrow: "02 · Academic Teaching Assistantships (3 FTMM Courses)",
    heading: "Practicum instruction & learning tools",
    subtitle:
      "Designed coding labs, benchmarks, interactive simulators, and instructional animations across three undergraduate courses at Universitas Airlangga.",
    icon: GraduationCap,
  },
  {
    track: "leadership",
    eyebrow: "03 · Research Leadership & Organizations",
    heading: "Directing research, governance & community service",
    subtitle:
      "Leading 28 researchers at IRIS Unair, supervising 119 BEM FTMM staff across 12 ministries, coordinating BSI Scholarship awardees, and KKN-BBK 8.",
    icon: Users,
  },
];

export default function ExperiencePage() {
  const stats = getPortfolioStats();

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 md:py-16 space-y-16 animate-enter">
      {/* Header */}
      <header className="max-w-3xl space-y-4 pb-8 border-b border-hairline">
        <div className="flex items-center gap-2 text-muted">
          <Briefcase size={16} strokeWidth={1.5} className="text-accent" />
          <span className="font-mono text-[12px]">02 / Experience</span>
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

      {/* Experience Tracks */}
      <div className="space-y-16">
        {TRACK_CONFIG.map((section) => {
          const items = EXPERIENCES.filter((e) => e.track === section.track);
          const Icon = section.icon;
          return (
            <section
              key={section.track}
              aria-label={section.heading}
              className="space-y-8"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-muted">
                  <Icon size={15} strokeWidth={1.5} className="text-accent" />
                  <span className="font-mono text-[12px]">{section.eyebrow}</span>
                </div>
                <h2 className="font-serif text-[26px] md:text-[32px] font-medium text-ink">
                  {section.heading}
                </h2>
                <p className="text-[14.5px] text-secondary max-w-2xl">
                  {section.subtitle}
                </p>
              </div>

              <div className="space-y-6">
                {items.map((exp, idx) => (
                  <article
                    key={exp.id}
                    className="grid grid-cols-1 md:grid-cols-[210px_1fr] gap-3 md:gap-8 pb-8 border-b border-hairline last:border-0 last:pb-0"
                  >
                    {/* Left: Period & Index */}
                    <div className="pt-1 flex md:flex-col items-center md:items-start justify-between md:justify-start gap-2">
                      <span className="font-mono text-[13px] text-muted tabular-nums">
                        {String(idx + 1).padStart(2, "0")} · {exp.period}
                      </span>
                      {exp.current && (
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-accent">
                          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                          Current
                        </span>
                      )}
                      {exp.highlightMetric && (
                        <span className="hidden md:inline-block mt-1 px-2.5 py-1 rounded-[6px] bg-raised border border-hairline font-mono text-[11px] text-secondary leading-snug">
                          {exp.highlightMetric}
                        </span>
                      )}
                    </div>

                    {/* Right: Card */}
                    <div className="rounded-[14px] bg-card border border-hairline p-5 md:p-6 space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="relative w-11 h-11 rounded-[8px] bg-[#fdfbf7] border border-hairline shrink-0 overflow-hidden flex items-center justify-center p-1.5">
                          {exp.logo ? (
                            <Image
                              src={exp.logo}
                              alt={`${exp.shortOrg} logo`}
                              fill
                              sizes="44px"
                              className="object-contain p-1"
                            />
                          ) : (
                            <span className="font-mono text-[13px] font-semibold text-[#1f1b16]">
                              {exp.monogram}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-[18px] font-medium text-ink leading-snug">
                            {exp.role}
                          </h3>
                          <p className="text-[14px] text-secondary mt-0.5">
                            {exp.org}
                          </p>
                        </div>
                      </div>

                      <ul className="pt-3 border-t border-hairline space-y-2.5 text-[14px] leading-[1.6] text-secondary">
                        {exp.points.map((pt, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className="w-3 h-px bg-strong shrink-0 mt-[11px]"
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* 2026 Technical Stack */}
      <section className="pt-12 border-t border-hairline space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted">
            <Wrench size={16} strokeWidth={1.5} className="text-accent" />
            <span className="font-mono text-[12px]">
              04 / Technical Stack (2026)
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
              className="rounded-[14px] bg-card border border-hairline p-6 space-y-4"
            >
              <div className="border-b border-hairline pb-3 space-y-1">
                <h3 className="text-[16px] font-medium text-ink">
                  {group.title}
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
