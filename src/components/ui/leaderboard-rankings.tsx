"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface LeaderboardRankingItem {
  userId: string;
  rank: number;
  userName: string;
  byline?: string;
  value: number;
  valueLabel?: string;
  displayed?: boolean;
  highlight?: string;
  level?: string;
  year?: number;
  primaryHref?: string;
  primaryExternal?: boolean;
  repoUrl?: string;
  caseStudyHref?: string;
  liveUrl?: string;
  anchorId?: string;
}

export interface LeaderboardRankingsProps {
  rankings: LeaderboardRankingItem[];
  currentUserId?: string;
  showPagination?: boolean;
  defaultPageSize?: number;
  emptyMessage?: string;
  className?: string;
}

const RANK_BADGE_STYLES: Record<number, { label: string; className: string }> = {
  1: {
    label: "1st",
    className:
      "bg-[#8C6A24]/12 text-[#8C6A24] border-[#8C6A24]/30 dark:bg-[#D4B06A]/15 dark:text-[#F0D79A] dark:border-[#D4B06A]/35",
  },
  2: {
    label: "2nd",
    className:
      "bg-[#475569]/10 text-[#334155] border-[#475569]/25 dark:bg-[#C7D2E0]/12 dark:text-[#C7D2E0] dark:border-[#C7D2E0]/25",
  },
  3: {
    label: "3rd",
    className:
      "bg-[#8C5E34]/10 text-[#7C4F28] border-[#8C5E34]/25 dark:bg-[#B38B59]/15 dark:text-[#D9B486] dark:border-[#B38B59]/30",
  },
};

export function LeaderboardRankings({
  rankings,
  currentUserId,
  showPagination = true,
  defaultPageSize = 10,
  emptyMessage = "No competition podiums recorded for this selection.",
  className,
}: LeaderboardRankingsProps) {
  const visibleItems = React.useMemo(
    () => rankings.filter((r) => r.displayed !== false),
    [rankings]
  );

  const pageSize = Math.max(1, defaultPageSize);
  const totalPages = Math.max(1, Math.ceil(visibleItems.length / pageSize));
  const [page, setPage] = React.useState(1);

  const safePage = Math.min(page, totalPages);

  // Preserve deep-link anchors from /experience (#award-...)
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const idx = visibleItems.findIndex((item) => item.anchorId === hash);
    if (idx >= 0) {
      const targetPage = Math.floor(idx / pageSize) + 1;
      setPage(targetPage);
      window.requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    }
  }, [visibleItems, pageSize]);

  const startIdx = (safePage - 1) * pageSize;
  const pageItems = showPagination
    ? visibleItems.slice(startIdx, startIdx + pageSize)
    : visibleItems;

  if (visibleItems.length === 0) {
    return (
      <div
        className={cn(
          "rounded-[14px] border border-hairline bg-page p-8 text-center text-[13.5px] text-secondary",
          className
        )}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="rounded-[14px] border border-hairline bg-page/65 divide-y divide-hairline overflow-hidden">
        {pageItems.map((item) => {
          const rankStyle = RANK_BADGE_STYLES[item.rank] ?? {
            label: `${item.rank}th`,
            className: "bg-raised text-secondary border-hairline",
          };
          const isCurrent = Boolean(currentUserId && item.userId === currentUserId);

          return (
            <div
              key={item.userId}
              id={item.anchorId}
              className={cn(
                "award-anchor-target scroll-mt-24 px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors duration-150",
                isCurrent ? "bg-accent-soft" : "hover:bg-raised/50"
              )}
            >
              {/* Left + Center: Fixed Rank Column + Clickable Competition Title */}
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <span
                  className={cn(
                    "w-11 h-7 shrink-0 rounded-[7px] border font-mono text-[11.5px] font-medium inline-flex items-center justify-center tabular-nums mt-0.5",
                    rankStyle.className
                  )}
                >
                  {rankStyle.label}
                </span>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    {item.primaryHref ? (
                      item.primaryExternal ? (
                        <a
                          href={item.primaryHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/link inline-flex items-center gap-1.5 text-[14.5px] font-medium text-ink hover:text-accent transition-colors duration-150"
                        >
                          <span>{item.userName}</span>
                          <ArrowUpRight
                            size={14}
                            strokeWidth={1.6}
                            className="text-muted group-hover/link:text-accent shrink-0"
                          />
                        </a>
                      ) : (
                        <Link
                          href={item.primaryHref}
                          className="group/link inline-flex items-center gap-1.5 text-[14.5px] font-medium text-ink hover:text-accent transition-colors duration-150"
                        >
                          <span>{item.userName}</span>
                          <ArrowRight
                            size={14}
                            strokeWidth={1.6}
                            className="text-muted group-hover/link:text-accent shrink-0"
                          />
                        </Link>
                      )
                    ) : (
                      <span className="text-[14.5px] font-medium text-ink">
                        {item.userName}
                      </span>
                    )}

                    {(item.year || item.level) && (
                      <span className="font-mono text-[11px] text-muted tabular-nums">
                        {item.year}
                        {item.level ? ` · ${item.level}` : ""}
                      </span>
                    )}
                  </div>

                  {item.byline && (
                    <p className="text-[12.5px] text-secondary leading-snug">
                      {item.byline}
                    </p>
                  )}

                  {item.highlight && (
                    <p className="text-[12px] text-muted leading-snug pt-0.5">
                      {item.highlight}
                    </p>
                  )}
                </div>
              </div>

              {/* Right: Explicit Dual Action Chips (GitHub Repo / Case Study / Live) */}
              <div className="flex flex-wrap items-center gap-1.5 pl-[58px] md:pl-0 shrink-0">
                {item.repoUrl && (
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-7 px-2.5 rounded-[7px] border border-accent-border bg-accent-soft text-accent hover:bg-raised font-mono text-[11px] font-medium inline-flex items-center gap-1 transition-colors duration-150"
                  >
                    <span>GitHub Repo</span>
                    <ArrowUpRight size={12} strokeWidth={1.6} />
                  </a>
                )}

                {item.caseStudyHref && (
                  <Link
                    href={item.caseStudyHref}
                    className={cn(
                      "h-7 px-2.5 rounded-[7px] border font-mono text-[11px] font-medium inline-flex items-center gap-1 transition-colors duration-150",
                      item.repoUrl
                        ? "border-hairline bg-card text-secondary hover:text-ink hover:border-strong"
                        : "border-accent-border bg-accent-soft text-accent hover:bg-raised"
                    )}
                  >
                    <span>Case study</span>
                    <ArrowRight size={12} strokeWidth={1.6} />
                  </Link>
                )}

                {item.liveUrl && (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-7 px-2.5 rounded-[7px] border border-hairline bg-card text-secondary hover:text-ink hover:border-strong font-mono text-[11px] font-medium inline-flex items-center gap-1 transition-colors duration-150"
                  >
                    <span>Live</span>
                    <ExternalLink size={11} strokeWidth={1.6} />
                  </a>
                )}

                {!item.repoUrl && !item.caseStudyHref && !item.liveUrl && (
                  <span className="font-mono text-[11px] text-muted px-2">
                    Certificate
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Footer */}
      {showPagination && totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="font-mono text-[11.5px] text-muted tabular-nums">
            Showing {startIdx + 1}–{Math.min(startIdx + pageSize, visibleItems.length)} of{" "}
            {visibleItems.length} podiums
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2.5 rounded-[8px] border border-hairline bg-card hover:bg-raised disabled:opacity-40 disabled:pointer-events-none text-[12px] font-medium text-ink inline-flex items-center gap-1 cursor-pointer transition-colors duration-150"
            >
              <ChevronLeft size={14} strokeWidth={1.5} />
              <span>Prev</span>
            </button>
            <span className="px-2 font-mono text-[11.5px] text-secondary tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2.5 rounded-[8px] border border-hairline bg-card hover:bg-raised disabled:opacity-40 disabled:pointer-events-none text-[12px] font-medium text-ink inline-flex items-center gap-1 cursor-pointer transition-colors duration-150"
            >
              <span>Next</span>
              <ChevronRight size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LeaderboardRankings;
