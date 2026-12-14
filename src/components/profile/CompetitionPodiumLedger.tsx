"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";
import { LeaderboardCard } from "@/components/ui/leaderboard-card";
import type { LeaderboardRanking } from "@/components/ui/leaderboard-podium";
import type { LeaderboardRankingItem } from "@/components/ui/leaderboard-rankings";
import type { AwardItem, Project } from "@/data/types";
import { cn } from "@/lib/utils";

interface CompetitionPodiumLedgerProps {
  awards: AwardItem[];
  projects: Project[];
}

const YEAR_OPTIONS = [
  { id: "all", label: "All Years (2024–2026)" },
  { id: "2026", label: "2026 Season" },
  { id: "2025", label: "2025 Season" },
  { id: "2024", label: "2024 Season" },
];

const TIER_RANK: Record<string, number> = {
  "1st": 1,
  "2nd": 2,
  "3rd": 3,
};

function resolveAwardLinks(
  award: AwardItem,
  projectMap: Map<string, Project>
): {
  repoUrl?: string;
  caseStudyHref?: string;
  liveUrl?: string;
  primaryHref?: string;
  primaryExternal: boolean;
} {
  const project = award.projectSlug
    ? projectMap.get(award.projectSlug)
    : undefined;
  const repoUrl = project?.links.github;
  const liveUrl = project?.links.live;
  const caseStudyHref = award.projectSlug
    ? `/projects/${award.projectSlug}`
    : undefined;
  const primaryHref = repoUrl ?? caseStudyHref;
  return {
    repoUrl,
    caseStudyHref,
    liveUrl,
    primaryHref,
    primaryExternal: Boolean(repoUrl),
  };
}

export function CompetitionPodiumLedger({
  awards,
  projects,
}: CompetitionPodiumLedgerProps) {
  const [selectedYear, setSelectedYear] = React.useState<string>("all");
  const [selectedRank, setSelectedRank] = React.useState<number | null>(null);

  const projectMap = React.useMemo(
    () => new Map(projects.map((p) => [p.slug, p])),
    [projects]
  );

  const externalPodiums = React.useMemo(
    () =>
      awards.filter(
        (a) =>
          a.scope === "external" &&
          (a.tier === "1st" || a.tier === "2nd" || a.tier === "3rd")
      ),
    [awards]
  );

  const yearFilteredPodiums = React.useMemo(() => {
    if (selectedYear === "all") return externalPodiums;
    const yr = Number(selectedYear);
    return externalPodiums.filter((a) => a.year === yr);
  }, [externalPodiums, selectedYear]);

  const countsByRank = React.useMemo(() => {
    const c1 = yearFilteredPodiums.filter((a) => a.tier === "1st").length;
    const c2 = yearFilteredPodiums.filter((a) => a.tier === "2nd").length;
    const c3 = yearFilteredPodiums.filter((a) => a.tier === "3rd").length;
    return { 1: c1, 2: c2, 3: c3, total: yearFilteredPodiums.length };
  }, [yearFilteredPodiums]);

  const handleYearChange = (nextYear: string) => {
    setSelectedYear(nextYear);
    if (selectedRank !== null) {
      const nextFiltered =
        nextYear === "all"
          ? externalPodiums
          : externalPodiums.filter((a) => a.year === Number(nextYear));
      const hasRank = nextFiltered.some(
        (a) => TIER_RANK[a.tier] === selectedRank
      );
      if (!hasRank) {
        setSelectedRank(null);
      }
    }
  };

  const handleSelectRank = (rank: number) => {
    setSelectedRank((prev) => (prev === rank ? null : rank));
  };

  const podiumRankings: LeaderboardRanking[] = React.useMemo(
    () => [
      {
        userId: "podium-1",
        userName: "1st Place Champions",
        rank: 1,
        value: countsByRank[1],
        valueLabel: `${countsByRank[1]}×`,
        subtitle:
          selectedRank === 1 ? "Showing 1st place · click to clear" : "Click to filter",
      },
      {
        userId: "podium-2",
        userName: "2nd Place Podiums",
        rank: 2,
        value: countsByRank[2],
        valueLabel: `${countsByRank[2]}×`,
        subtitle:
          selectedRank === 2 ? "Showing 2nd place · click to clear" : "Click to filter",
      },
      {
        userId: "podium-3",
        userName: "3rd Place Podiums",
        rank: 3,
        value: countsByRank[3],
        valueLabel: `${countsByRank[3]}×`,
        subtitle:
          selectedRank === 3 ? "Showing 3rd place · click to clear" : "Click to filter",
      },
    ],
    [countsByRank, selectedRank]
  );

  const rankingItems: LeaderboardRankingItem[] = React.useMemo(() => {
    const tierFiltered =
      selectedRank === null
        ? yearFilteredPodiums
        : yearFilteredPodiums.filter((a) => TIER_RANK[a.tier] === selectedRank);

    return [...tierFiltered]
      .sort((a, b) => {
        const ra = TIER_RANK[a.tier] ?? 99;
        const rb = TIER_RANK[b.tier] ?? 99;
        if (ra !== rb) return ra - rb;
        return b.year - a.year;
      })
      .map((award) => {
        const links = resolveAwardLinks(award, projectMap);
        return {
          userId: award.id,
          anchorId: `award-${award.id}`,
          rank: TIER_RANK[award.tier] ?? 3,
          userName: award.event,
          byline: `${award.category} — ${award.host}`,
          value: award.year,
          valueLabel: String(award.year),
          displayed: true,
          highlight: award.highlight,
          level: award.level,
          year: award.year,
          primaryHref: links.primaryHref,
          primaryExternal: links.primaryExternal,
          repoUrl: links.repoUrl,
          caseStudyHref: links.caseStudyHref,
          liveUrl: links.liveUrl,
        };
      });
  }, [yearFilteredPodiums, selectedRank, projectMap]);

  const honorableAndFinalists = React.useMemo(
    () =>
      awards.filter(
        (a) =>
          a.scope === "external" &&
          (a.tier === "honorable" ||
            a.tier === "finalist" ||
            a.tier === "semifinalist" ||
            a.tier === "rank" ||
            a.tier === "selection")
      ),
    [awards]
  );

  const internalAwards = React.useMemo(
    () => awards.filter((a) => a.scope === "internal"),
    [awards]
  );

  const dateRangeLabel =
    selectedYear === "all"
      ? `2024 – 2026 · ${countsByRank.total} external podium finishes`
      : `${selectedYear} Season · ${countsByRank.total} external podium ${countsByRank.total === 1 ? "finish" : "finishes"}`;

  return (
    <div className="space-y-6">
      <LeaderboardCard
        title="External Competition Podiums"
        fromDate="2024-01-01"
        toDate="2026-12-31"
        dateRangeLabel={dateRangeLabel}
        runOptions={YEAR_OPTIONS}
        selectedRunId={selectedYear}
        onRunChange={handleYearChange}
        podiumRankings={podiumRankings}
        selectedRank={selectedRank}
        onSelectRank={handleSelectRank}
        defaultPageSize={10}
        emptyMessage="No external podiums in this tier for the selected year."
        filterBar={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Filter podium list by placement"
              className="flex flex-wrap items-center gap-1.5"
            >
              {[
                { rank: null as number | null, label: "All podiums", count: countsByRank.total },
                { rank: 1, label: "1st Place", count: countsByRank[1] },
                { rank: 2, label: "2nd Place", count: countsByRank[2] },
                { rank: 3, label: "3rd Place", count: countsByRank[3] },
              ].map((pill) => {
                const isActive = selectedRank === pill.rank;
                return (
                  <button
                    key={pill.label}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedRank(pill.rank)}
                    className={cn(
                      "h-8 px-3 rounded-[8px] font-mono text-[11.5px] inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer",
                      isActive
                        ? "bg-ink text-page font-medium"
                        : "bg-page border border-hairline text-secondary hover:text-ink hover:border-strong"
                    )}
                  >
                    <span>{pill.label}</span>
                    <span
                      className={cn(
                        "tabular-nums",
                        isActive ? "text-page/75" : "text-muted"
                      )}
                    >
                      {pill.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[11px] text-muted">
              Click any podium block or row to open repository / case study
            </span>
          </div>
        }
        rankings={rankingItems}
      />

      {/* Secondary Honors Bento Cards: Honorable Mentions / Finalists & Internal IRIS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-[18px] bg-card border border-hairline p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-mono text-[12px] text-muted">
              Honorable mentions, finalists &amp; top ranks ({honorableAndFinalists.length})
            </h3>
          </div>
          <ul className="divide-y divide-hairline text-[13.5px]">
            {honorableAndFinalists.map((award) => {
              const links = resolveAwardLinks(award, projectMap);
              return (
                <li
                  id={`award-${award.id}`}
                  key={award.id}
                  className="award-anchor-target scroll-mt-24 px-2 -mx-2 rounded-[8px] py-2.5 flex items-start justify-between gap-3 transition-colors duration-200"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-ink">
                      {links.primaryHref ? (
                        links.primaryExternal ? (
                          <a
                            href={links.primaryHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-accent transition-colors duration-150"
                          >
                            {award.event}
                          </a>
                        ) : (
                          <Link
                            href={links.primaryHref}
                            className="hover:text-accent transition-colors duration-150"
                          >
                            {award.event}
                          </Link>
                        )
                      ) : (
                        award.event
                      )}{" "}
                      <span className="font-mono text-[11.5px] text-accent ml-1">
                        {award.placement}
                      </span>
                    </p>
                    <p className="text-[12.5px] text-secondary">
                      {award.category} · {award.host} ({award.year})
                    </p>
                    {award.highlight && (
                      <p className="text-[12px] text-muted mt-0.5">
                        {award.highlight}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pt-0.5 font-mono text-[11px]">
                    {links.repoUrl && (
                      <a
                        href={links.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent hover:underline inline-flex items-center gap-0.5"
                      >
                        <span>Repo</span>
                        <ArrowUpRight size={11} />
                      </a>
                    )}
                    {links.liveUrl && (
                      <a
                        href={links.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-secondary hover:text-ink inline-flex items-center gap-0.5"
                      >
                        <span>Live</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                    {links.caseStudyHref && (
                      <Link
                        href={links.caseStudyHref}
                        className="text-muted hover:text-ink inline-flex items-center gap-0.5"
                      >
                        <span>Study</span>
                        <ArrowRight size={11} />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-[18px] bg-card border border-hairline p-5 space-y-3 h-fit">
          <h3 className="font-mono text-[12px] text-muted">
            Internal research distinctions (IRIS Unair · {internalAwards.length})
          </h3>
          <ul className="divide-y divide-hairline text-[13.5px]">
            {internalAwards.map((award) => {
              const links = resolveAwardLinks(award, projectMap);
              return (
                <li
                  id={`award-${award.id}`}
                  key={award.id}
                  className="award-anchor-target scroll-mt-24 px-2 -mx-2 rounded-[8px] py-2.5 flex items-start justify-between gap-3 transition-colors duration-200"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-ink">
                      {links.primaryHref ? (
                        links.primaryExternal ? (
                          <a
                            href={links.primaryHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-accent transition-colors duration-150"
                          >
                            {award.placement}
                          </a>
                        ) : (
                          <Link
                            href={links.primaryHref}
                            className="hover:text-accent transition-colors duration-150"
                          >
                            {award.placement}
                          </Link>
                        )
                      ) : (
                        award.placement
                      )}{" "}
                      <span className="font-mono text-[11.5px] text-muted ml-1">
                        ({award.year})
                      </span>
                    </p>
                    <p className="text-[12.5px] text-secondary">
                      {award.event} — {award.category}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pt-0.5 font-mono text-[11px]">
                    {links.repoUrl && (
                      <a
                        href={links.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent hover:underline inline-flex items-center gap-0.5"
                      >
                        <span>Repo</span>
                        <ArrowUpRight size={11} />
                      </a>
                    )}
                    {links.caseStudyHref && (
                      <Link
                        href={links.caseStudyHref}
                        className="text-muted hover:text-ink inline-flex items-center gap-0.5"
                      >
                        <span>Study</span>
                        <ArrowRight size={11} />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default CompetitionPodiumLedger;
