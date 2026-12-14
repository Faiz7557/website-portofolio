"use client";

import React, { useState } from "react";
import { TechLogoGroup } from "@/components/ui/tech-logo";
import type { SkillGroup } from "@/data/types";
import { cn } from "@/lib/utils";

export interface DomainBarItem {
  label: string;
  shortLabel: string;
  count: number;
  groupId: string;
}

export interface StatsBentoProps {
  groups: SkillGroup[];
  summary: {
    totalProjects: number;
    totalSkills: number;
    externalPodiums: number;
    firstPlaces: number;
    secondPlaces: number;
    thirdPlaces: number;
    liveDemoCount: number;
    githubRepoCount: number;
    internships: number;
    teachingCourses: number;
  };
  domainDistribution: DomainBarItem[];
  className?: string;
}

export function StatsBento({
  groups,
  summary,
  domainDistribution,
  className,
}: StatsBentoProps) {
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const maxDomainCount = Math.max(1, ...domainDistribution.map((d) => d.count));

  const toggleGroup = (groupId: string) => {
    setActiveGroupId((prev) => (prev === groupId ? null : groupId));
  };

  const activeGroupTitle =
    groups.find((g) => g.id === activeGroupId)?.title ?? null;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Top Quantified Asymmetric Bento Grid (Adapted from shadcn StatsBento) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-6 md:grid-rows-2">
        {/* Primary Stat Card (3 cols x 2 rows) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#1E66E0]/30 bg-[#101B3A] p-7 text-white shadow-[0_18px_42px_-16px_rgba(16,27,58,0.45)] sm:p-8 md:col-span-3 md:row-span-2 dark:border-[#E2C275]/25 dark:bg-[#0E162B] dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.7)]">
          {/* Diagonal Hatched Pattern Overlay matching reference mask */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.22)_0px_1px,transparent_1px_11px)] opacity-25 [mask-image:radial-gradient(ellipse_85%_60%_at_100%_0%,#000_65%,transparent_110%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#60A5FA]/20 blur-[70px] dark:bg-[#E2C275]/18"
          />

          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#BFDBFE] dark:text-[#FDE68A]">
              <span aria-hidden="true">✦</span>
              <span>Verified Technical Footprint</span>
            </span>

            <div className="flex flex-wrap items-baseline gap-3">
              <p className="font-serif text-[52px] leading-none font-medium tracking-[-0.03em] tabular-nums sm:text-[60px]">
                {summary.totalProjects}
              </p>
              <span className="font-mono text-[12px] text-slate-300">
                projects · {summary.totalSkills} core tools &amp; methods
              </span>
            </div>

            <p className="max-w-sm text-[13.5px] leading-relaxed text-slate-300/90">
              Applied across {summary.internships} industry internships (PT SPIL
              &amp; AirNav Indonesia), {summary.teachingCourses} FTMM UNAIR
              courses, and {summary.externalPodiums} competition podiums.
            </p>
          </div>

          <div className="relative z-10 mt-6 grid grid-cols-2 gap-2 border-t border-white/12 pt-4 font-mono text-[11px] sm:grid-cols-4">
            <div className="rounded-lg bg-white/[0.06] px-2.5 py-1.5">
              <p className="text-[13px] font-semibold text-white tabular-nums">
                38
              </p>
              <p className="text-[10px] text-slate-300/80">Python runs</p>
            </div>
            <div className="rounded-lg bg-white/[0.06] px-2.5 py-1.5">
              <p className="text-[13px] font-semibold text-white tabular-nums">
                16
              </p>
              <p className="text-[10px] text-slate-300/80">Next.js apps</p>
            </div>
            <div className="rounded-lg bg-white/[0.06] px-2.5 py-1.5">
              <p className="text-[13px] font-semibold text-white tabular-nums">
                13
              </p>
              <p className="text-[10px] text-slate-300/80">GeoAI models</p>
            </div>
            <div className="rounded-lg bg-white/[0.06] px-2.5 py-1.5">
              <p className="text-[13px] font-semibold text-white tabular-nums">
                74+
              </p>
              <p className="text-[10px] text-slate-300/80">Sim tests</p>
            </div>
          </div>
        </div>

        {/* Secondary Stat A: Interactive Domain Output Sparkbars (3 cols x 1 row) */}
        <div className="flex flex-col justify-between gap-4 rounded-[22px] border border-hairline bg-card p-6 sm:flex-row sm:items-center md:col-span-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">
                Domains &amp; Output
              </p>
              {activeGroupTitle && (
                <button
                  className="font-mono text-[10px] text-accent hover:underline cursor-pointer"
                  onClick={() => setActiveGroupId(null)}
                  type="button"
                >
                  Reset
                </button>
              )}
            </div>
            <p className="font-serif text-[26px] leading-tight font-medium text-ink tabular-nums">
              {domainDistribution.length} Active Tracks
            </p>
            <p className="text-[12px] text-secondary">
              {activeGroupTitle
                ? `Spotlight: ${activeGroupTitle}`
                : "Click any bar to spotlight a skill domain"}
            </p>
          </div>

          <div
            aria-label="Project count across technical domains"
            className="flex h-20 shrink-0 items-end gap-2 self-stretch sm:self-auto"
          >
            {domainDistribution.map((bar) => {
              const pct = Math.max(18, Math.round((bar.count / maxDomainCount) * 100));
              const isSelected = activeGroupId === bar.groupId;
              return (
                <button
                  aria-label={`${bar.label}: ${bar.count} projects — click to spotlight ${bar.groupId}`}
                  aria-pressed={isSelected}
                  className="group flex h-full flex-col items-center justify-end gap-1 cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent rounded"
                  key={bar.label}
                  onClick={() => toggleGroup(bar.groupId)}
                  title={`${bar.label}: ${bar.count} projects`}
                  type="button"
                >
                  <span className="font-mono text-[9.5px] text-muted tabular-nums transition-colors group-hover:text-ink">
                    {bar.count}
                  </span>
                  <div className="flex h-11 w-3 items-end rounded-full bg-raised/90 p-0.5">
                    <span
                      className={cn(
                        "w-full rounded-full transition-all duration-200",
                        isSelected
                          ? "bg-[#1E66E0] shadow-[0_0_8px_rgba(30,102,224,0.45)] dark:bg-[#E2C275] dark:shadow-[0_0_8px_rgba(226,194,117,0.5)]"
                          : "bg-[#1E66E0]/70 group-hover:bg-[#1E66E0] dark:bg-[#38BDF8]/75 dark:group-hover:bg-[#E2C275]"
                      )}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[8.5px] tracking-tight text-muted">
                    {bar.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tertiary Stat B: Competition Podiums (1 col) */}
        <div className="flex flex-col items-center justify-center rounded-[22px] border border-hairline bg-card p-5 text-center md:col-span-1">
          <p className="font-serif text-[32px] leading-none font-medium text-ink tabular-nums">
            {summary.externalPodiums}
          </p>
          <p className="mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            Podiums
          </p>
          <p className="mt-1 font-mono text-[10px] text-accent tabular-nums">
            {summary.firstPlaces}·{summary.secondPlaces}·{summary.thirdPlaces}
          </p>
        </div>

        {/* Tertiary Stat C: Live & Open Repositories (2 cols) */}
        <div className="flex items-center gap-4 rounded-[22px] border border-hairline bg-raised/85 p-5 md:col-span-2">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#1E66E0]/25 bg-card text-[18px] text-[#1E66E0] shadow-xs dark:border-[#E2C275]/30 dark:text-[#E2C275]">
            ★
          </div>
          <div className="min-w-0">
            <p className="font-serif text-[20px] leading-tight font-medium text-ink tabular-nums">
              {summary.liveDemoCount} Live · {summary.githubRepoCount} Repos
            </p>
            <p className="mt-1 text-[12px] text-secondary">
              Deployed web systems &amp; audited codebases
            </p>
          </div>
        </div>
      </div>

      {/* Bottom 5 Quantified Domain Skill Bento Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
        {groups.map((group, idx) => {
          const isHighlighted = activeGroupId === group.id;
          const isDimmed = activeGroupId !== null && !isHighlighted;
          const spanClass =
            idx < 2
              ? "md:col-span-3"
              : idx === 4
                ? "md:col-span-6 lg:col-span-2"
                : "md:col-span-3 lg:col-span-2";

          return (
            <section
              aria-label={group.title}
              className={cn(
                "flex flex-col justify-between rounded-[20px] border bg-card p-5 transition-all duration-200 sm:p-6",
                spanClass,
                isHighlighted
                  ? "border-[#1E66E0] ring-2 ring-[#1E66E0]/25 shadow-[0_14px_32px_-12px_rgba(30,102,224,0.22)] dark:border-[#E2C275] dark:ring-[#E2C275]/25"
                  : "border-hairline hover:border-[#1E66E0]/35 dark:hover:border-[#E2C275]/35",
                isDimmed && "opacity-55 hover:opacity-95"
              )}
              key={group.id}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2.5 border-b border-hairline pb-3">
                  <div className="min-w-0 space-y-1">
                    <h3 className="flex items-start gap-2 text-[15.5px] font-medium leading-snug text-ink">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-[11px] text-[#1E66E0] dark:text-[#E2C275]"
                      >
                        ✦
                      </span>
                      <span>{group.title}</span>
                    </h3>
                    <p className="text-[12.5px] leading-relaxed text-muted">
                      {group.description}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#1E66E0]/20 bg-[#1E66E0]/8 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#1E66E0] tabular-nums dark:border-[#E2C275]/25 dark:bg-[#E2C275]/10 dark:text-[#E2C275]">
                    {group.countLabel}
                  </span>
                </div>

                {/* Group Quantitative Highlight Strip */}
                <p className="mt-3 rounded-[8px] bg-raised/80 px-2.5 py-1.5 font-mono text-[10.5px] text-secondary tabular-nums">
                  {group.summaryMetric}
                </p>

                {/* Skill Rows (logo + name + quantified metric badge + concise detail) */}
                <ul className="mt-3 divide-y divide-hairline">
                  {group.items.map((skill) => (
                    <li
                      className="py-2.5 first:pt-1 last:pb-0"
                      key={skill.name}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                        <div className="flex min-w-0 items-center gap-2">
                          <TechLogoGroup max={3} size={16} text={skill.name} />
                          <span className="text-[13px] font-medium leading-snug text-ink">
                            {skill.name}
                          </span>
                        </div>
                        {skill.metric && (
                          <span className="shrink-0 rounded-md border border-hairline bg-raised px-2 py-0.5 font-mono text-[10px] font-medium text-accent tabular-nums">
                            {skill.metric}
                          </span>
                        )}
                      </div>
                      {skill.detail && (
                        <p className="mt-0.5 pl-[24px] font-mono text-[11px] leading-snug text-muted">
                          {skill.detail}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default StatsBento;
