"use client";

import * as React from "react";
import { Activity, Layers, ShieldAlert, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const INTERACTIVE_SLUGS = new Set([
  "unity-brugada-ecg",
  "fit-machine-unlearning",
  "sdc-nutriscan-spatial",
]);

export function hasFlagshipDataViz(slug: string): boolean {
  return INTERACTIVE_SLUGS.has(slug);
}

interface FlagshipDataVizProps {
  slug: string;
  onInteract?: () => void;
}

/* -------------------------------------------------------------------------- */
/* 1. Brugada Syndrome 12-Lead ECG + SHAP Attribution Explorer                */
/* -------------------------------------------------------------------------- */

type EcgLead = "V1" | "V2" | "V3";

const ECG_LEADS: Record<
  EcgLead,
  {
    path: string;
    shapBand: { x: number; w: number };
    shapScore: string;
    morphology: string;
  }
> = {
  V1: {
    // Classic Type-1 coved ST-elevation (>2mm J-point + negative T-wave)
    path: "M 0 66 L 52 66 Q 60 56 68 66 L 88 66 L 94 72 L 101 20 L 108 82 L 116 32 Q 134 26 154 78 Q 168 92 184 66 L 245 66 Q 253 56 261 66 L 281 66 L 287 72 L 294 20 L 301 82 L 309 32 Q 327 26 347 78 Q 361 92 377 66 L 420 66",
    shapBand: { x: 108, w: 66 },
    shapScore: "+0.42 (ST-Segment)",
    morphology: "Coved Type-1 ST elevation",
  },
  V2: {
    // High precordial J-point saddleback/coved transition
    path: "M 0 66 L 52 66 Q 60 58 68 66 L 88 66 L 95 70 L 102 24 L 109 78 L 117 42 Q 136 38 152 64 Q 168 50 184 66 L 245 66 Q 253 58 261 66 L 281 66 L 288 70 L 295 24 L 302 78 L 310 42 Q 329 38 345 64 Q 361 50 377 66 L 420 66",
    shapBand: { x: 108, w: 58 },
    shapScore: "+0.31 (J-Point)",
    morphology: "Precordial J-point deflection",
  },
  V3: {
    // Normal reference precordial baseline
    path: "M 0 66 L 52 66 Q 60 58 68 66 L 88 66 L 95 72 L 102 18 L 109 78 L 115 66 L 146 66 Q 164 44 182 66 L 245 66 Q 253 58 261 66 L 281 66 L 288 72 L 295 18 L 302 78 L 308 66 L 339 66 Q 357 44 375 66 L 420 66",
    shapBand: { x: 108, w: 36 },
    shapScore: "+0.07 (Baseline)",
    morphology: "Isoelectric ST reference",
  },
};

function BrugadaEcgViz({ onInteract }: { onInteract?: () => void }) {
  const [lead, setLead] = React.useState<EcgLead>("V1");
  const [shapOn, setShapOn] = React.useState(true);
  const info = ECG_LEADS[lead];

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative w-full h-full bg-raised pt-12 sm:pt-14 px-4 sm:px-5 pb-3.5 flex flex-col justify-between gap-2 overflow-hidden"
    >
      {/* Blueprint grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      {/* Interactive Lead & SHAP Controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {(["V1", "V2", "V3"] as EcgLead[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInteract?.();
                setLead(item);
              }}
              aria-pressed={lead === item}
              className={cn(
                "h-7 px-2.5 rounded-[6px] font-mono text-[11px] transition-colors cursor-pointer",
                lead === item
                  ? "bg-ink text-page font-medium"
                  : "bg-card border border-hairline text-secondary hover:text-ink"
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInteract?.();
            setShapOn((v) => !v);
          }}
          aria-pressed={shapOn}
          className={cn(
            "h-7 px-2.5 rounded-[6px] font-mono text-[11px] inline-flex items-center gap-1.5 border transition-colors cursor-pointer",
            shapOn
              ? "bg-accent-soft border-accent-border text-accent font-medium"
              : "bg-card border-hairline text-secondary hover:text-ink"
          )}
        >
          <Sparkles size={11} strokeWidth={1.7} />
          <span>SHAP {shapOn ? "ON" : "OFF"}</span>
        </button>
      </div>

      {/* SVG Precordial ECG Strip */}
      <div className="relative z-10 flex-1 min-h-[92px] rounded-[10px] bg-card/90 border border-hairline px-3 py-2 flex flex-col justify-center">
        <div className="flex items-center justify-between font-mono text-[10px] text-muted mb-1">
          <span className="inline-flex items-center gap-1 text-ink font-medium">
            <Activity size={11} className="text-accent" />
            Lead {lead} · {info.morphology}
          </span>
          <span className="hidden sm:inline tabular-nums">25 mm/s</span>
        </div>

        <svg
          viewBox="0 0 420 105"
          className="w-full h-[84px] sm:h-[110px] overflow-visible"
          role="img"
          aria-label={`Simulated ${lead} ECG waveform with SHAP attribution`}
        >
          {shapOn && (
            <>
              <rect
                x={info.shapBand.x}
                y={8}
                width={info.shapBand.w}
                height={88}
                rx={4}
                fill="var(--accent)"
                fillOpacity={0.18}
              />
              <rect
                x={info.shapBand.x + 193}
                y={8}
                width={info.shapBand.w}
                height={88}
                rx={4}
                fill="var(--accent)"
                fillOpacity={0.12}
              />
            </>
          )}
          <line
            x1="0"
            y1="66"
            x2="420"
            y2="66"
            stroke="var(--border-strong)"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <path
            d={info.path}
            fill="none"
            stroke="var(--text-primary)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Telemetry Footer */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] sm:text-[11px]">
        <span className="text-accent font-medium tabular-nums">
          SHAP: {shapOn ? info.shapScore : "Hidden"}
        </span>
        <span className="text-secondary tabular-nums">
          AUROC <strong className="text-ink">0.9345</strong> · F1{" "}
          <strong className="text-ink">0.857</strong>
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. SISA-XGBoost Machine Unlearning Fairness Audit                          */
/* -------------------------------------------------------------------------- */

type SisaMode = "baseline" | "naive" | "stratified";

const SISA_STATES: Record<
  SisaMode,
  {
    label: string;
    fpr: string;
    status: string;
    alert: boolean;
    shards: number[];
    note: string;
  }
> = {
  baseline: {
    label: "Baseline",
    fpr: "2.43%",
    status: "Balanced Shards",
    alert: false,
    shards: [82, 84, 80, 83, 81],
    note: "Pre-deletion SISA ensemble across 129,348 URLs",
  },
  naive: {
    label: "Naive Delete",
    fpr: "100.0%",
    status: "Shard-3 Collateral Spike",
    alert: true,
    shards: [82, 84, 18, 83, 81],
    note: "Concentrated forget requests starve Shard 3 negative support",
  },
  stratified: {
    label: "Stratified SISA",
    fpr: "2.61%",
    status: "Mitigated",
    alert: false,
    shards: [74, 76, 73, 75, 74],
    note: "Cross-shard stratification preserves minority decision boundary",
  },
};

function SisaUnlearningViz({ onInteract }: { onInteract?: () => void }) {
  const [mode, setMode] = React.useState<SisaMode>("naive");
  const current = SISA_STATES[mode];

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative w-full h-full bg-raised pt-12 sm:pt-14 px-4 sm:px-5 pb-3.5 flex flex-col justify-between gap-2.5 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Mode Switcher */}
      <div className="relative z-10 flex flex-wrap items-center gap-1">
        {(["baseline", "naive", "stratified"] as SisaMode[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInteract?.();
              setMode(key);
            }}
            aria-pressed={mode === key}
            className={cn(
              "h-7 px-2.5 rounded-[6px] font-mono text-[10.5px] sm:text-[11px] transition-colors cursor-pointer",
              mode === key
                ? "bg-ink text-page font-medium"
                : "bg-card border border-hairline text-secondary hover:text-ink"
            )}
          >
            {SISA_STATES[key].label}
          </button>
        ))}
      </div>

      {/* Main Split Diagnostic Panel */}
      <div className="relative z-10 flex-1 grid grid-cols-12 gap-2.5 items-stretch min-h-0">
        {/* Left: Subgroup FPR Readout */}
        <div className="col-span-5 rounded-[10px] bg-card/95 border border-hairline p-3 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
            <ShieldAlert
              size={12}
              className={current.alert ? "text-red-500" : "text-accent"}
            />
            <span className="truncate">Slice FPR</span>
          </div>

          <div>
            <p
              className={cn(
                "font-serif text-[26px] sm:text-[32px] font-medium leading-none tabular-nums",
                current.alert ? "text-red-500 dark:text-red-400" : "text-ink"
              )}
            >
              {current.fpr}
            </p>
            <p className="font-mono text-[10px] text-secondary mt-1.5 line-clamp-2">
              {current.status}
            </p>
          </div>
        </div>

        {/* Right: 5 Shard Support Bars */}
        <div className="col-span-7 rounded-[10px] bg-card/95 border border-hairline p-3 flex flex-col justify-between">
          <span className="font-mono text-[10px] text-muted">
            SISA Shard Class Balance (S1–S5)
          </span>
          <div className="flex items-end gap-2 h-[74px] sm:h-[90px] pt-2">
            {current.shards.map((val, idx) => {
              const isCollapsedShard = mode === "naive" && idx === 2;
              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center justify-end gap-1 h-full"
                >
                  <div className="w-full flex-1 flex items-end bg-raised rounded-[4px] overflow-hidden p-0.5">
                    <div
                      style={{ height: `${val}%` }}
                      className={cn(
                        "w-full rounded-[3px] transition-all duration-300",
                        isCollapsedShard
                          ? "bg-red-500 dark:bg-red-400"
                          : "bg-accent/80"
                      )}
                    />
                  </div>
                  <span className="font-mono text-[9.5px] text-muted">
                    S{idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10.5px] text-secondary">
        <span className="truncate">{current.note}</span>
        <span className="shrink-0 tabular-nums text-muted">129,348 URLs</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. NUTRISCAN — Spatial Autoregressive (SAR) Spillover Grid                 */
/* -------------------------------------------------------------------------- */

const SAR_DISTRICTS = [
  { id: "D01", direct: 0.34, spillover: 0.14 },
  { id: "D02", direct: 0.48, spillover: 0.21 },
  { id: "D03", direct: 0.62, spillover: 0.28 },
  { id: "D04", direct: 0.41, spillover: 0.18 },
  { id: "D05", direct: 0.29, spillover: 0.11 },
  { id: "D06", direct: 0.55, spillover: 0.24 },
  { id: "D07", direct: 0.78, spillover: 0.36 },
  { id: "D08", direct: 0.86, spillover: 0.41 },
  { id: "D09", direct: 0.69, spillover: 0.31 },
  { id: "D10", direct: 0.44, spillover: 0.19 },
  { id: "D11", direct: 0.38, spillover: 0.16 },
  { id: "D12", direct: 0.64, spillover: 0.29 },
  { id: "D13", direct: 0.73, spillover: 0.34 },
  { id: "D14", direct: 0.52, spillover: 0.22 },
  { id: "D15", direct: 0.31, spillover: 0.12 },
];

function isNeighbor(a: number, b: number): boolean {
  const ra = Math.floor(a / 5);
  const ca = a % 5;
  const rb = Math.floor(b / 5);
  const cb = b % 5;
  return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
}

function NutriscanSarViz({ onInteract }: { onInteract?: () => void }) {
  const [selectedIdx, setSelectedIdx] = React.useState(7); // D08 hotspot default
  const focus = SAR_DISTRICTS[selectedIdx];

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative w-full h-full bg-raised pt-12 sm:pt-14 px-4 sm:px-5 pb-3.5 flex flex-col justify-between gap-2 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10.5px]">
        <span className="inline-flex items-center gap-1.5 text-ink font-medium">
          <Layers size={12} className="text-accent" />
          <span>Interactive SAR Spillover Matrix (Click/Hover District)</span>
        </span>
        <span className="text-accent font-medium tabular-nums shrink-0">
          pseudo-R² 0.958
        </span>
      </div>

      {/* 5x3 Spatial Grid */}
      <div className="relative z-10 flex-1 grid grid-cols-5 gap-1.5 min-h-[96px]">
        {SAR_DISTRICTS.map((tile, idx) => {
          const isSelected = idx === selectedIdx;
          const isSpillover = isNeighbor(idx, selectedIdx);
          return (
            <button
              key={tile.id}
              type="button"
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") {
                  setSelectedIdx(idx);
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
                onInteract?.();
                setSelectedIdx(idx);
              }}
              aria-pressed={isSelected}
              className={cn(
                "rounded-[7px] border px-1.5 py-1 flex flex-col items-start justify-between text-left transition-all duration-150 cursor-pointer",
                isSelected
                  ? "bg-accent text-page border-accent shadow-[var(--shadow-sm)]"
                  : isSpillover
                    ? "bg-accent-soft text-ink border-accent-border"
                    : "bg-card/90 text-secondary border-hairline hover:border-strong"
              )}
            >
              <span className="font-mono text-[9.5px] opacity-80">
                {tile.id}
              </span>
              <span className="font-mono text-[11px] font-medium tabular-nums">
                {tile.direct.toFixed(2)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Spillover Readout */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] sm:text-[11px]">
        <span className="text-ink tabular-nums">
          Focus <strong>{focus.id}</strong> · Direct{" "}
          <strong>{focus.direct.toFixed(2)}</strong>
        </span>
        <span className="text-accent font-medium tabular-nums">
          Neighbor Spillover (ρWy): +{focus.spillover.toFixed(2)}
        </span>
      </div>
    </div>
  );
}

export default function FlagshipDataViz({
  slug,
  onInteract,
}: FlagshipDataVizProps) {
  if (slug === "unity-brugada-ecg") {
    return <BrugadaEcgViz onInteract={onInteract} />;
  }
  if (slug === "fit-machine-unlearning") {
    return <SisaUnlearningViz onInteract={onInteract} />;
  }
  if (slug === "sdc-nutriscan-spatial") {
    return <NutriscanSarViz onInteract={onInteract} />;
  }
  return null;
}
