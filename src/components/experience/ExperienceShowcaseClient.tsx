"use client";

import { useEffect, useMemo, useState } from "react";
import { Compass, Sparkles } from "lucide-react";
import AIAgentLanes, {
  type AgentLane,
  type AgentStep,
} from "@/components/ui/kokonut-ai-agent-lanes";
import SuiseiConstellationTimeline from "@/components/experience/SuiseiConstellationTimeline";
import type { ExperienceItem, ExperienceTrack } from "@/data/types";

const EXPERIENCE_LANES: AgentLane[] = [
  {
    id: "unair-core",
    name: "UNAIR Core",
    steps: [
      {
        tool: "think",
        label: "B.Sc. Data Science Technology · FTMM UNAIR",
        start: 0,
        end: 1.2,
        periodLabel: "Sep 2023",
        result: "GPA 3.87 · Entered Universitas Airlangga (Class of 2027)",
      },
      {
        tool: "write",
        label: "Integrated AI & Data Systems Profile",
        start: 12.0,
        end: 13.6,
        periodLabel: "2026 – Present",
      },
    ],
  },
  {
    id: "industry",
    name: "Industry",
    summary: "PT SPIL Deep RL (+14.3%) & AirNav 60× faster reporting",
    steps: [
      {
        tool: "search",
        label: "PT SPIL · 4 Jalur Simulator & Heuristics",
        start: 8.6,
        end: 9.4,
        targetId: "pt-spil",
        periodLabel: "Jan – Feb 2026",
        result: "74 passing automated tests · 200 deterministic seeds",
      },
      {
        tool: "search",
        label: "AirNav Surabaya · Airsight PKL",
        start: 9.4,
        end: 10.2,
        targetId: "airnav-indonesia",
        periodLabel: "Feb – Mar 2026",
        result: "1 hr → 1 min reporting · 8 ICAO branches",
      },
      {
        tool: "think",
        label: "PT SPIL · MaskablePPO Deep RL Thesis",
        start: 10.2,
        end: 11.4,
        targetId: "pt-spil",
        periodLabel: "Apr – Jul 2026",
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
        tool: "read",
        label: "TA Statistical Computing",
        start: 9.2,
        end: 10.5,
        targetId: "ta-komstat",
        periodLabel: "Even 2025/26",
        result: "RMarkdown labs + OLS vs MLE visual animations",
      },
      {
        tool: "read",
        label: "TA Data Structures (Strukdat)",
        start: 10.7,
        end: 11.3,
        targetId: "ta-strukdat",
        periodLabel: "Odd 2026/27",
        result: "Strukdat Gaming · 60-player live SSE classroom quiz",
      },
      {
        tool: "read",
        label: "TA Data Mining II Practicum",
        start: 11.3,
        end: 11.9,
        targetId: "ta-datmin2",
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
        tool: "think",
        label: "IRIS Researcher (Batch 2023)",
        start: 5.0,
        end: 8.8,
        targetId: "iris-researcher",
        periodLabel: "Feb – Dec 2025",
        result:
          "Researcher of the Year 2025 · 1st Kaggle Clash 3 · Maduranese NMT",
      },
      {
        tool: "write",
        label: "Director of R&D · IRIS Unair",
        start: 9.0,
        end: 11.8,
        targetId: "iris-director",
        periodLabel: "Jan 2026 – Present",
        result: "Led 28 members · 4 tracks · Anti-leakage ML sim",
      },
    ],
  },
  {
    id: "leadership",
    name: "Leadership",
    summary: "119 BEM staff evaluated · BSI Coordinator · KKN-BBK 8",
    steps: [
      {
        tool: "write",
        label: "UKM JJUA & HIMATESDA Kesma",
        start: 1.4,
        end: 2.6,
        targetId: "jjua-staff",
        periodLabel: "Oct 2023 – Dec 2024",
        result: "Campus exhibition & 6 departmental student-support tools",
      },
      {
        tool: "write",
        label: "BEM FTMM Adkesma",
        start: 2.6,
        end: 4.6,
        targetId: "bem-adkesma",
        periodLabel: "Feb 2024 – Jan 2025",
        result: "CoC DILAN & SIDIKA · 13 advocacy programs",
      },
      {
        tool: "write",
        label: "BEM Inspectorate General & BSI Coord.",
        start: 4.6,
        end: 8.6,
        targetId: "bem-irjen",
        periodLabel: "Jan 2025 – Jan 2026",
        result: "119 staff evaluated · 18 work programs · BSI Workshop",
      },
      {
        tool: "write",
        label: "KKN-BBK 8 Tech Lead",
        start: 10.8,
        end: 11.7,
        targetId: "kkn-bbk-8",
        periodLabel: "Jul – Aug 2026",
        result: 'EduWash "Kaka PINTAS" Next.js 16 sanitation web game',
      },
    ],
  },
];

const EXPERIENCE_SYNTHESIS =
  "Across Oct 2023 to Present at Universitas Airlangga (GPA 3.87), parallel tracks converge across industry engineering (PT SPIL MaskablePPO Deep RL thesis at +14.3% net revenue and AirNav Airsight reporting in under 1 minute), 3 FTMM Teaching Assistantships, directing 28 researchers at IRIS Unair, and supervising 119 BEM FTMM staff alongside 20 competition podiums.";

const TICK_LABELS: Record<number, string> = {
  0: "Q4 '23",
  2: "Q2 '24",
  4: "Q4 '24",
  6: "Q2 '25",
  8: "Q4 '25",
  10: "Q2 '26",
  12: "Q4 '26",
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
  "pt-spil",
  "airnav-indonesia",
  "kkn-bbk-8",
  "ta-strukdat",
  "ta-datmin2",
];

function formatCareerDate(s: number): string {
  if (s >= 12.6) return "Present";
  const clamped = Math.max(0, Math.min(12.6, s));
  // 0 -> Oct 2023 (month index 9), ~3 months per unit
  const totalMonths = Math.round(clamped * 3.1);
  const date = new Date(2023, 9 + totalMonths, 1);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function ExperienceShowcaseClient({
  experiences,
}: {
  experiences: ExperienceItem[];
}) {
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
    if (!step.targetId) return;
    const targetId = step.targetId;
    if (activeTrack !== "all") {
      setActiveTrack("all");
    }
    setHighlightedId(targetId);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        const el = document.getElementById(`exp-${targetId}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    });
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
              industry, teaching &amp; R&amp;D
            </span>
          </h2>
          <p className="max-w-2xl text-[14.5px] text-secondary">
            Interactive multi-lane timeline mapping overlapping internships,
            FTMM teaching assistantships, IRIS R&amp;D leadership, and campus
            governance from Oct 2023 to Present. Click any track or scrub the
            run to inspect milestones and jump to the detailed constellation
            below.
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
              return `Voyage complete · Oct 2023 – Present (${experiences.length} roles)`;
            }
            if (running > 0) {
              return `${running} ${running === 1 ? "track" : "tracks"} active · ${formatCareerDate(now)}`;
            }
            return now === 0
              ? "Ready · Oct 2023 – Present"
              : `UNAIR Core · ${formatCareerDate(now)}`;
          }}
          task="How do Faiz Iqbal's industry, teaching & leadership tracks converge (Oct 2023 – Present)?"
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
