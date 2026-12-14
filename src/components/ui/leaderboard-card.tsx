"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  LeaderboardPodium,
  type LeaderboardRanking as LeaderboardPodiumRanking,
} from "@/components/ui/leaderboard-podium";
import {
  LeaderboardRankings,
  type LeaderboardRankingItem,
} from "@/components/ui/leaderboard-rankings";

interface LeaderboardRunOption {
  id: string;
  label: string;
}

interface LeaderboardCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  fromDate: string | Date;
  toDate: string | Date;
  dateRangeLabel?: string;
  podiumRankings: LeaderboardPodiumRanking[];
  rankings: LeaderboardRankingItem[];
  currentUserId?: string;
  runOptions?: LeaderboardRunOption[];
  selectedRunId?: string;
  onRunChange?: (runId: string) => void;
  selectedRank?: number | null;
  onSelectRank?: (rank: number) => void;
  filterBar?: React.ReactNode;
  defaultPageSize?: number;
  emptyMessage?: string;
}

function formatRangeDate(date: string | Date) {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const LeaderboardCard = React.forwardRef<HTMLDivElement, LeaderboardCardProps>(
  (
    {
      className,
      title = "Leaderboard",
      fromDate,
      toDate,
      dateRangeLabel,
      podiumRankings,
      rankings,
      currentUserId,
      runOptions,
      selectedRunId,
      onRunChange,
      selectedRank,
      onSelectRank,
      filterBar,
      defaultPageSize = 10,
      emptyMessage,
      ...props
    },
    ref
  ) => {
    const fromLabel = formatRangeDate(fromDate);
    const toLabel = formatRangeDate(toDate);
    const resolvedRunId = selectedRunId ?? runOptions?.[0]?.id ?? "";
    const hasOnRunChange = Boolean(onRunChange);
    const [localRunId, setLocalRunId] = React.useState(resolvedRunId);

    React.useEffect(() => {
      if (hasOnRunChange) return;
      setLocalRunId(resolvedRunId);
    }, [hasOnRunChange, resolvedRunId]);

    const activeRunId = hasOnRunChange ? resolvedRunId : localRunId;

    return (
      <div
        ref={ref}
        className={cn(
          "bg-card rounded-[20px] border border-hairline p-5 sm:p-6 shadow-[var(--shadow-sm)]",
          className
        )}
        {...props}
      >
        <div className="mb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-[20px] sm:text-[22px] font-medium text-ink leading-tight">
              {title}
            </h3>
            <p className="font-mono text-[12px] text-muted tabular-nums">
              {dateRangeLabel ?? `${fromLabel} – ${toLabel}`}
            </p>
          </div>

          {runOptions && runOptions.length > 0 ? (
            <select
              aria-label="Filter competition podiums by year"
              value={activeRunId}
              onChange={(e) => {
                if (onRunChange) {
                  onRunChange(e.target.value);
                  return;
                }
                setLocalRunId(e.target.value);
              }}
              className="h-9 rounded-[8px] border border-hairline bg-page px-3 font-mono text-[12.5px] text-ink outline-none focus:border-accent cursor-pointer w-fit"
            >
              {runOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : null}
        </div>

        <LeaderboardPodium
          rankings={podiumRankings}
          selectedRank={selectedRank}
          onSelectRank={onSelectRank}
          className="mb-5"
        />

        {filterBar ? <div className="mb-4">{filterBar}</div> : null}

        <LeaderboardRankings
          rankings={rankings}
          currentUserId={currentUserId}
          showPagination
          defaultPageSize={defaultPageSize}
          emptyMessage={emptyMessage}
        />
      </div>
    );
  }
);

LeaderboardCard.displayName = "LeaderboardCard";

export { LeaderboardCard };
export type { LeaderboardCardProps, LeaderboardRunOption };
