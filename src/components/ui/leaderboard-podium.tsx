"use client";

import * as React from "react";
import { Award, Medal, Trophy } from "lucide-react";
import { SuiseiStarMark } from "@/components/ui/suisei-star-mark";
import { cn } from "@/lib/utils";

export interface LeaderboardRanking {
  userId: string;
  userName: string;
  rank: number;
  value: number;
  subtitle?: string;
  valueLabel?: string;
}

export interface LeaderboardPodiumProps {
  rankings: LeaderboardRanking[];
  selectedRank?: number | null;
  onSelectRank?: (rank: number) => void;
  className?: string;
}

interface PedestalStyle {
  label: string;
  heightClass: string;
  surfaceClass: string;
  badgeClass: string;
  icon: typeof Trophy;
}

const PEDESTAL_META: Record<1 | 2 | 3, PedestalStyle> = {
  1: {
    label: "1st Place",
    heightClass: "min-h-[156px] sm:min-h-[180px]",
    surfaceClass:
      "bg-[#0A1026] text-[#F8F6EE] border-[#254A7A] dark:bg-[#142B52] dark:border-[#D4B06A]/40",
    badgeClass:
      "bg-[#D4B06A]/18 text-[#F0D79A] border border-[#D4B06A]/40",
    icon: Trophy,
  },
  2: {
    label: "2nd Place",
    heightClass: "min-h-[126px] sm:min-h-[144px]",
    surfaceClass:
      "bg-raised text-ink border-hairline hover:border-strong",
    badgeClass:
      "bg-card text-[#475569] border border-hairline dark:text-[#C7D2E0]",
    icon: Medal,
  },
  3: {
    label: "3rd Place",
    heightClass: "min-h-[108px] sm:min-h-[124px]",
    surfaceClass:
      "bg-raised/70 text-ink border-hairline hover:border-strong",
    badgeClass:
      "bg-card text-[#8C5E34] border border-hairline dark:text-[#B38B59]",
    icon: Award,
  },
};

export function LeaderboardPodium({
  rankings,
  selectedRank,
  onSelectRank,
  className,
}: LeaderboardPodiumProps) {
  // Classic Olympic 3-step order: 2nd (left) | 1st (center) | 3rd (right)
  const byRank = new Map<number, LeaderboardRanking>();
  for (const item of rankings) {
    byRank.set(item.rank, item);
  }
  const orderedSlots = ([2, 1, 3] as const)
    .map((r) => byRank.get(r))
    .filter((x): x is LeaderboardRanking => Boolean(x));

  if (orderedSlots.length === 0) return null;

  return (
    <div
      role="group"
      aria-label="Competition podium tiers"
      className={cn(
        "grid grid-cols-3 items-end gap-2.5 sm:gap-4",
        className
      )}
    >
      {orderedSlots.map((entry) => {
        const rankKey = (entry.rank === 1 || entry.rank === 2 || entry.rank === 3
          ? entry.rank
          : 3) as 1 | 2 | 3;
        const meta = PEDESTAL_META[rankKey];
        const Icon = meta.icon;
        const isInteractive = Boolean(onSelectRank);
        const isSelected = selectedRank === entry.rank;
        const isDimmed =
          selectedRank !== null &&
          selectedRank !== undefined &&
          !isSelected;
        const isEmpty = entry.value === 0;

        const content = (
          <>
            {rankKey === 1 && (
              <div
                aria-hidden="true"
                className="suisei-tartan-bg pointer-events-none absolute inset-0 opacity-55 [mask-image:radial-gradient(ellipse_90%_75%_at_100%_0%,#000_50%,transparent_100%)]"
              />
            )}

            <div className="relative z-10 flex items-center justify-between gap-2 w-full">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 font-mono text-[10.5px] sm:text-[11px] font-medium",
                  meta.badgeClass
                )}
              >
                <Icon size={12} strokeWidth={1.6} />
                <span>{meta.label}</span>
              </span>
              {rankKey === 1 && (
                <SuiseiStarMark
                  variant="8pt"
                  size={13}
                  className="text-[#D4B06A] shrink-0"
                />
              )}
            </div>

            <div className="relative z-10 space-y-1 text-left w-full">
              <p
                className={cn(
                  "font-display text-[26px] sm:text-[34px] font-medium leading-none tabular-nums",
                  rankKey === 1 ? "text-[#F8F6EE]" : "text-ink"
                )}
              >
                {entry.valueLabel ?? entry.value}
              </p>
              <p
                className={cn(
                  "text-[12px] sm:text-[13px] font-medium leading-snug truncate",
                  rankKey === 1 ? "text-[#F0D79A]" : "text-ink"
                )}
              >
                {entry.userName}
              </p>
              {entry.subtitle && (
                <p
                  className={cn(
                    "font-mono text-[10.5px] truncate hidden sm:block",
                    rankKey === 1 ? "text-[#C7D2E0]" : "text-muted"
                  )}
                >
                  {entry.subtitle}
                </p>
              )}
            </div>
          </>
        );

        const sharedClasses = cn(
          "relative overflow-hidden rounded-[14px] border p-3.5 sm:p-4 flex flex-col justify-between gap-3 text-left transition-[border-color,opacity,box-shadow] duration-150",
          meta.heightClass,
          meta.surfaceClass,
          isInteractive && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          isSelected && "border-accent ring-2 ring-accent ring-offset-2 ring-offset-card",
          (isDimmed || isEmpty) && !isSelected && "opacity-60 hover:opacity-95"
        );

        if (isInteractive) {
          return (
            <button
              key={entry.userId}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectRank?.(entry.rank)}
              className={sharedClasses}
            >
              {content}
            </button>
          );
        }

        return (
          <div key={entry.userId} className={sharedClasses}>
            {content}
          </div>
        );
      })}
    </div>
  );
}

export default LeaderboardPodium;
