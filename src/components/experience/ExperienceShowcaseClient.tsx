"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, Sparkles } from "lucide-react";
import AIAgentLanes, {
  type AchievementTier,
  type AgentLane,
  type AgentStep,
} from "@/components/ui/kokonut-ai-agent-lanes";
import SuiseiConstellationTimeline from "@/components/experience/SuiseiConstellationTimeline";
import { AWARDS } from "@/data/awards";
import { PROFILE } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import type { ExperienceItem, ExperienceTrack } from "@/data/types";

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

/** Timeline origin: Sep 2023 = 0.0, 3 months per unit -> Present (Dec 2026) = 13.0. */
function dateToT(year: number, month: number): number {
  return Number((((year - 2023) * 12 + (month - 9)) / 3).toFixed(2));
}

function parseProjectMonth(
  period?: string
): { month: number; label: string } | null {
  if (!period) return null;
  const match = period.match(
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})/i
  );
  if (!match) return null;
  const monKey = match[1].toLowerCase();
  const monNum = MONTHS[monKey];
  if (!monNum) return null;
  const monCap = match[1].charAt(0).toUpperCase() + match[1].slice(1, 3).toLowerCase();
  return { month: monNum, label: `${monCap} ${match[2]}` };
}

function buildAchievementSteps(): AgentStep[] {
  const projectMap = new Map(PROJECTS.map((p) => [p.slug, p]));
  const notableAwards = AWARDS.filter(
    (a) =>
      (a.scope === "external" &&
        (a.tier === "1st" || a.tier === "2nd" || a.tier === "3rd")) ||
      a.scope === "internal"
  );

  // Separate known-month awards from year-only awards so we never invent months.
  const yearOnlyBuckets = new Map<number, string[]>();
  const parsedById = new Map<
    string,
    { month: number; periodLabel: string } | null
  >();

  for (const award of notableAwards) {
    const proj = award.projectSlug ? projectMap.get(award.projectSlug) : undefined;
    const parsed = parseProjectMonth(proj?.period);
    if (parsed) {
      parsedById.set(award.id, { month: parsed.month, periodLabel: parsed.label });
    } else {
      parsedById.set(award.id, null);
      const list = yearOnlyBuckets.get(award.year) ?? [];
      list.push(award.id);
      yearOnlyBuckets.set(award.year, list);
    }
  }

  // Spread year-only entries across non-colliding year spans before Q4 '26 known months.
  const yearSpans: Record<number, [number, number]> = {
    2024: [2.4, 4.4],
    2025: [5.6, 8.8],
    2026: [9.45, 11.95],
  };

  const yearOnlyPos = new Map<string, number>();
  for (const [yr, ids] of yearOnlyBuckets.entries()) {
    const [lo, hi] = yearSpans[yr] ?? [9.5, 11.8];
    const count = ids.length;
    ids.forEach((id, idx) => {
      const t =
        count === 1 ? (lo + hi) / 2 : lo + ((hi - lo) * idx) / (count - 1);
      yearOnlyPos.set(id, Number(t.toFixed(2)));
    });
  }

  return notableAwards
    .map((award): AgentStep => {
      const known = parsedById.get(award.id);
      let start: number;
      if (known) {
        const raw = dateToT(award.year, known.month);
        // Keep Dec 2026 slightly inside 13.0 before the final synthesis join.
        start = Math.min(12.92, raw);
      } else {
        start = yearOnlyPos.get(award.id) ?? 10.5;
      }

      const tier: AchievementTier =
        award.scope === "internal"
          ? "internal"
          : ((award.tier as "1st" | "2nd" | "3rd") || "1st");

      const href = award.projectSlug
        ? `/projects/${award.projectSlug}`
        : `/profile#award-${award.id}`;

      return {
        id: award.id,
        tool: "write",
        tier,
        label: award.event,
        placementLabel: award.placement,
        subtitle: `${award.category} · ${award.host} (${award.level})`,
        periodLabel: known ? known.periodLabel : String(award.year),
        result: award.highlight ?? `${award.placement} — ${award.category}`,
        start,
        end: Number((start + 0.08).toFixed(2)),
        href,
        actionLabel: award.projectSlug ? "Open Case Study" : "View in Honors",
      };
    })
    .sort((a, b) => a.start - b.start);
}

const EXPERIENCE_LANES: AgentLane[] = [
  {
    id: "unair-core",
    name: "UNAIR Core",
    steps: [
      {
        id: "unair-entry",
        tool: "think",
        label: "B.Sc. Data Science Technology · FTMM UNAIR",
        start: 0,
        end: 0.4,
        href: "/profile#education",
        actionLabel: "View Education",
        periodLabel: "Sep 2023",
        result: `GPA ${PROFILE.gpa} · Entered Universitas Airlangga (Class of 2027)`,
      },
      {
        id: "unair-synthesis",
        tool: "write",
        label: "Integrated AI & Data Systems Profile",
        start: 13.0,
        end: 13.8,
        href: "/profile",
        actionLabel: "View Profile",
        periodLabel: "2026 – Present",
        result: "Open to Data Scientist, Applied ML & AI Engineering roles",
      },
    ],
  },
  {
    id: "industry",
    name: "Industry",
    summary: "AirNav 60× faster reporting & PT SPIL Deep RL (+14.3%)",
    steps: [
      {
        id: "airnav-pkl",
        tool: "search",
        label: "AirNav Surabaya · Airsight PKL",
        start: dateToT(2026, 2),
        end: dateToT(2026, 4),
        targetId: "airnav-indonesia",
        actionLabel: "Jump to Role",
        periodLabel: "Feb – Mar 2026",
        result: "1 hr → 1 min reporting · 8 ICAO branches",
      },
      {
        id: "spil-sim",
        tool: "search",
        label: "PT SPIL · 4 Jalur Simulator & Heuristics",
        start: dateToT(2026, 5),
        end: 11.83,
        targetId: "pt-spil",
        actionLabel: "Jump to Role",
        periodLabel: "May – Nov 2026",
        result: "74 passing automated tests · 200 deterministic seeds",
      },
      {
        id: "spil-thesis",
        tool: "think",
        label: "PT SPIL · MaskablePPO Deep RL Thesis",
        start: 11.83,
        end: dateToT(2026, 12),
        targetId: "pt-spil",
        actionLabel: "Jump to Role",
        periodLabel: "May – Nov 2026",
        result: "IDR 1,593.6M mean net revenue (+14.3% vs heuristic)",
      },
    ],
  },
  {
    id: "teaching",
    name: "Teaching",
    summary: "3 FTMM UNAIR courses · interactive labs & CV benchmarks",
    steps: [
      {
        id: "ta-komstat",
        tool: "read",
        label: "TA Statistical Computing",
        start: dateToT(2026, 2),
        end: dateToT(2026, 7),
        targetId: "ta-komstat",
        actionLabel: "Jump to Role",
        periodLabel: "Even 2025/26",
        result: "RMarkdown labs + OLS vs MLE visual animations",
      },
      {
        id: "ta-strukdat",
        tool: "read",
        label: "TA Data Structures (Strukdat)",
        start: dateToT(2026, 9),
        end: dateToT(2026, 11),
        targetId: "ta-strukdat",
        actionLabel: "Jump to Role",
        periodLabel: "Odd 2026/27",
        result: "Strukdat Gaming · 60-player live SSE classroom quiz",
      },
      {
        id: "ta-datmin2",
        tool: "read",
        label: "TA Data Mining II Practicum",
        start: dateToT(2026, 11),
        end: 13.0,
        targetId: "ta-datmin2",
        actionLabel: "Jump to Role",
        periodLabel: "Odd 2026/27",
        result: "PyTorch · timm · Optuna CIFAR-10 benchmarks",
      },
    ],
  },
  {
    id: "iris",
    name: "IRIS R&D",
    summary: "Researcher of the Year 2025 → R&D Director (28 members)",
    steps: [
      {
        id: "iris-researcher",
        tool: "think",
        label: "IRIS Researcher (Batch 2023)",
        start: dateToT(2025, 2),
        end: dateToT(2025, 12) + 0.25,
        targetId: "iris-researcher",
        actionLabel: "Jump to Role",
        periodLabel: "Feb – Dec 2025",
        result:
          "Researcher of the Year 2025 · 1st Kaggle Clash 3 · Maduranese NMT",
      },
      {
        id: "iris-director",
        tool: "write",
        label: "Director of R&D · IRIS Unair",
        start: dateToT(2026, 1),
        end: 13.0,
        targetId: "iris-director",
        actionLabel: "Jump to Role",
        periodLabel: "Jan 2026 – Present",
        result: "Led 28 members · 4 tracks · Anti-leakage ML sim",
      },
    ],
  },
  {
    id: "bem-ftmm",
    name: "BEM FTMM",
    summary: "Adkesma Staff (13 programs) → Inspectorate General (119 staff)",
    steps: [
      {
        id: "bem-adkesma",
        tool: "write",
        label: "Staff, Ministry of Student Advocacy (Adkesma)",
        start: dateToT(2024, 2),
        end: dateToT(2025, 1),
        targetId: "bem-adkesma",
        actionLabel: "Jump to Role",
        periodLabel: "Feb 2024 – Jan 2025",
        result: "CoC DILAN & SIDIKA · 13 student advocacy programs",
      },
      {
        id: "bem-irjen",
        tool: "write",
        label: "Inspectorate General · BEM FTMM",
        start: dateToT(2025, 1),
        end: dateToT(2026, 1),
        targetId: "bem-irjen",
        actionLabel: "Jump to Role",
        periodLabel: "Jan 2025 – Jan 2026",
        result: "Supervised 119 staff across 12 ministries · 18 work programs",
      },
    ],
  },
  {
    id: "himatesda",
    name: "HIMATESDA",
    summary: "Student Welfare Staff (Kesma) · 6 departmental initiatives",
    steps: [
      {
        id: "himatesda-kesma",
        tool: "write",
        label: "Student Welfare Staff (Kesma) · HIMATESDA",
        start: dateToT(2024, 3),
        end: dateToT(2025, 1),
        targetId: "himatesda-kesma",
        actionLabel: "Jump to Role",
        periodLabel: "Mar – Dec 2024",
        result: "Led Silabus Sains Data (SSD) & Kesma Information Tools (KIT)",
      },
    ],
  },
  {
    id: "bsi-scholarship",
    name: "BSI Scholarship",
    summary: "UNAIR Coordinator · active mediator & Workshop 2025 lead",
    steps: [
      {
        id: "bsi-coordinator",
        tool: "write",
        label: "Coordinator · BSI Scholarship UNAIR",
        start: dateToT(2024, 10),
        end: 13.0,
        targetId: "bsi-coordinator",
        actionLabel: "Jump to Role",
        periodLabel: "Oct 2024 – Present",
        result: "Official cohort mediator & BSI Workshop 2025 lead",
      },
    ],
  },
  {
    id: "ukm-jjua",
    name: "UKM JJUA",
    summary: "Organizational Staff · training & campus exhibition",
    steps: [
      {
        id: "jjua-staff",
        tool: "write",
        label: "Organizational Staff · UKM Ju-Jitsu UNAIR",
        start: 0.45,
        end: dateToT(2024, 12),
        targetId: "jjua-staff",
        actionLabel: "Jump to Role",
        periodLabel: "Oct 2023 – Nov 2024",
        result: "Training logistics & 2024 campus student-org exhibition",
      },
    ],
  },
  {
    id: "kkn-bbk-8",
    name: "KKN-BBK 8",
    summary: "Tech & Digital Education Lead · EduWash Next.js 16",
    steps: [
      {
        id: "kkn-bbk-8",
        tool: "write",
        label: "Tech Lead · KKN-BBK 8 Desa Demung 2",
        start: dateToT(2026, 7),
        end: dateToT(2026, 9),
        targetId: "kkn-bbk-8",
        actionLabel: "Jump to Role",
        periodLabel: "Jul – Aug 2026",
        result: 'Built EduWash "Kaka PINTAS" sanitation education web game',
      },
    ],
  },
  {
    id: "achievements",
    name: "Achievements",
    kind: "milestones",
    summary: "20 external podiums (8× 1st, 6× 2nd, 6× 3rd) + 2 IRIS awards",
    footerLink: {
      label: "View all 35 honors in Profile",
      href: "/profile#honors",
    },
    steps: buildAchievementSteps(),
  },
];

const EXPERIENCE_SYNTHESIS = `Across Sep 2023 to Present at Universitas Airlangga (GPA ${PROFILE.gpa}), parallel tracks converge across industry engineering (PT SPIL MaskablePPO Deep RL thesis at +14.3% net revenue and AirNav Airsight reporting in under 1 minute), 3 FTMM Teaching Assistantships, directing 28 researchers at IRIS Unair, leading across BEM FTMM (119 staff), HIMATESDA, BSI Scholarship UNAIR, UKM JJUA, and KKN-BBK 8 alongside 20 external competition podiums and 2 internal IRIS distinctions.`;

const TICK_LABELS: Record<number, string> = {
  0: "Q4 '23",
  2: "Q1 '24",
  4: "Q3 '24",
  6: "Q1 '25",
  8: "Q3 '25",
  10: "Q1 '26",
  12: "Q3 '26",
};

const LATEST_ORDER = [
  "pt-spil",
  "airnav-indonesia",
  "ta-strukdat",
  "ta-datmin2",
  "iris-director",
  "kkn-bbk-8",
  "ta-komstat",
  "iris-researcher",
  "bem-irjen",
  "bsi-coordinator",
  "himatesda-kesma",
  "bem-adkesma",
  "jjua-staff",
];

const CHRONOLOGICAL_ORDER = [
  "jjua-staff",
  "bem-adkesma",
  "himatesda-kesma",
  "bsi-coordinator",
  "bem-irjen",
  "iris-researcher",
  "ta-komstat",
  "iris-director",
  "airnav-indonesia",
  "pt-spil",
  "kkn-bbk-8",
  "ta-strukdat",
  "ta-datmin2",
];

function formatCareerDate(s: number): string {
  if (s >= 13.0) return "Present";
  const clamped = Math.max(0, Math.min(12.99, s));
  // 0 -> Sep 2023 (month index 8), 3 months per unit
  const totalMonths = Math.round(clamped * 3);
  const date = new Date(2023, 8 + totalMonths, 1);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function ExperienceShowcaseClient({
  experiences,
}: {
  experiences: ExperienceItem[];
}) {
  const router = useRouter();
  const [activeTrack, setActiveTrack] = useState<"all" | ExperienceTrack>(
    "all"
  );
  const [sortOrder, setSortOrder] = useState<"latest" | "chronological">(
    "latest"
  );
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const sortedExperiences = useMemo(() => {
    const order =
      sortOrder === "latest" ? LATEST_ORDER : CHRONOLOGICAL_ORDER;
    const rank = new Map(order.map((id, i) => [id, i]));
    return [...experiences].sort(
      (a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99)
    );
  }, [experiences, sortOrder]);

  useEffect(() => {
    if (!highlightedId) return;
    const timer = window.setTimeout(() => setHighlightedId(null), 2200);
    return () => window.clearTimeout(timer);
  }, [highlightedId]);

  const handleStepAction = (step: AgentStep) => {
    if (step.targetId) {
      const targetId = step.targetId;
      const delay = activeTrack !== "all" ? 90 : 50;
      if (activeTrack !== "all") {
        setActiveTrack("all");
      }
      setHighlightedId(targetId);
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const el = document.getElementById(`exp-${targetId}`);
          el?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, delay);
      });
      return;
    }

    if (step.href) {
      router.push(step.href);
    }
  };

  return (
    <div className="space-y-16">
      {/* Section 01: KokonutUI Concurrent Career Telemetry */}
      <section aria-label="Concurrent Career Lanes" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted">
            <Sparkles
              className="size-3.5 text-[#1E66E0] dark:text-[#E2C275]"
              strokeWidth={1.6}
            />
            <span className="font-mono text-[12px]">
              01 · Concurrent Career Telemetry
            </span>
          </div>
          <h2 className="font-serif text-[26px] font-medium text-ink md:text-[32px]">
            Parallel tracks across{" "}
            <span className="font-normal italic text-secondary">
              industry, organizations &amp; honors
            </span>
          </h2>
          <p className="max-w-2xl text-[14.5px] text-secondary">
            Interactive multi-lane timeline mapping overlapping internships, 3
            FTMM teaching assistantships, every campus organization role, and 22
            competition &amp; research achievements (Sep 2023 – Present). Click any
            bar or achievement pin to inspect details below — click again or use
            its action button to jump directly to the related role or project.
          </p>
        </div>

        <AIAgentLanes
          answer={EXPERIENCE_SYNTHESIS}
          formatDuration={(_, step) => step?.periodLabel ?? ""}
          formatTick={(t) => TICK_LABELS[t] ?? `${t}`}
          formatTime={formatCareerDate}
          lanes={EXPERIENCE_LANES}
          onStepAction={handleStepAction}
          statusFormatter={({ done, running, now }) => {
            if (done) {
              return `Voyage complete · Sep 2023 – Present (${experiences.length} roles · 22 honors)`;
            }
            if (running > 0) {
              return `${running} ${running === 1 ? "track" : "tracks"} active · ${formatCareerDate(now)}`;
            }
            return now === 0
              ? "Ready · Sep 2023 – Present"
              : `UNAIR Core · ${formatCareerDate(now)}`;
          }}
          task="How do Faiz Iqbal's industry, teaching, organization & competition tracks converge (Sep 2023 – Present)?"
          tickStep={2}
          toolNames={{
            search: "Industry",
            read: "Teaching",
            think: "Research",
            write: "Leadership",
          }}
          variant="suisei"
        />
      </section>

      {/* Section 02: Anavafest-Style Hoshimachi Suisei Constellation Voyage */}
      <section aria-label="Starlight Experience Voyage" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted">
            <Compass
              className="size-3.5 text-[#1E66E0] dark:text-[#E2C275]"
              strokeWidth={1.6}
            />
            <span className="font-mono text-[12px]">
              02 · Starlight Experience Voyage
            </span>
          </div>
          <h2 className="font-serif text-[26px] font-medium text-ink md:text-[32px]">
            Scroll-guided{" "}
            <span className="font-normal italic text-secondary">
              constellation milestones
            </span>
          </h2>
          <p className="max-w-2xl text-[14.5px] text-secondary">
            Follow the Suisei starlight comet as you scroll through each role —
            tracing the glowing constellation trail, igniting star medallions,
            and revealing verified engineering &amp; leadership outcomes.
          </p>
        </div>

        <SuiseiConstellationTimeline
          activeTrack={activeTrack}
          highlightedId={highlightedId}
          items={sortedExperiences}
          onSortOrderChange={setSortOrder}
          onTrackChange={setActiveTrack}
          sortOrder={sortOrder}
        />
      </section>
    </div>
  );
}

export default ExperienceShowcaseClient;
