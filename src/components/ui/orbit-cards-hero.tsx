"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight, Gauge } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { PROFILE } from "@/data/profile";
import { getPortfolioStats } from "@/data/stats";

const STATS = getPortfolioStats();

interface MilestoneItem {
  id: string;
  title: string;
  subtitle: string;
  iconPath: string;
}

const MILESTONES: MilestoneItem[] = [
  {
    id: "spil",
    title: "PT SPIL · Thesis",
    subtitle: "MaskablePPO DRL",
    iconPath: "M3 3v18h18 M7 16l4-4 4 4 6-6",
  },
  {
    id: "caliber",
    title: "CALIBER 2026",
    subtitle: "1st / 120 teams",
    iconPath: "M6 9H4.5a2.5 2.5 0 0 1 0-5H6 M18 9h1.5a2.5 2.5 0 0 0 0-5H18 M4 22h16 M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22 M14 14.66V17c0 .55.47.98-.97 1.21C16.15 18.75 17 20.24 17 22 M18 2H6v7a6 6 0 0 0 12 0V2Z",
  },
  {
    id: "iris",
    title: "IRIS Unair R&D",
    subtitle: "28 researchers & PMs",
    iconPath: "M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5",
  },
  {
    id: "airnav",
    title: "AirNav Airsight",
    subtitle: "8 ICAO branches",
    iconPath: "M22 12h-4l-3 9L9 3l-3 9H2",
  },
  {
    id: "podiums",
    title: "Competitions",
    subtitle: `${STATS.externalPodiums} podiums · ${STATS.firstPlaces}× 1st`,
    iconPath: "M18 20V10 M12 20V4 M6 20v-6",
  },
  {
    id: "teaching",
    title: "Teaching Asst.",
    subtitle: `${STATS.teachingCoursesCount} FTMM courses`,
    iconPath: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  },
];

const PROJECT_TILES: Record<string, string> = {
  spil: "/projects/spil-game-iso.webp",
  airnav3: "/projects/airnav-3.webp",
  tabat: "/projects/poisson-2026-tabat.webp",
  sejiwa: "/projects/dataquest-5-sejiwa.webp",
};

type PanelTuple = [number, number, number, number, "card" | "tile" | "mat", string?];

const RING_PANELS: PanelTuple[] = [
  [-20, 36, 24, 78, "card", "spil"],
  [22, 36, 78, 76, "card", "iris"],
  [60, 34, 16, 78, "card", "podiums"],
  [-62, 28, 74, 80, "tile", "spil"],
  [94, 28, 96, 74, "tile", "tabat"],
  [-96, 30, 12, 78, "card", "caliber"],
  [124, 22, 10, 78, "mat"],
  [-128, 26, 74, 72, "tile", "airnav3"],
  [152, 32, 78, 74, "card", "airnav"],
  [-158, 30, 14, 78, "card", "teaching"],
  [180, 26, 54, 76, "tile", "sejiwa"],
  [-136, 18, -56, 56, "mat"],
  [104, 18, -52, 56, "mat"],
];

const STAGE_CSS = `
.oh {
  position: relative;
  width: 100%;
  height: calc(880px * var(--oh-s, 1));
  overflow: hidden;
  background: var(--bg-page);
}
.oh .oh-stage {
  position: absolute;
  left: 50%;
  top: 0;
  width: 1440px;
  height: 880px;
  transform: translateX(-50%) scale(var(--oh-s, 1));
  transform-origin: top center;
  font-family: var(--font-sans);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
}
.oh .abs {
  position: absolute;
}
.oh .eyebrow {
  left: 0;
  right: 0;
  top: 44px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--text-muted);
}
.oh .h1 {
  left: 0;
  right: 0;
  top: 74px;
  text-align: center;
  font-family: var(--font-serif);
  color: var(--text-primary);
}
.oh .h1 .l1 {
  display: block;
  font-weight: 500;
  font-size: 84px;
  line-height: 0.96;
  letter-spacing: -0.03em;
}
.oh .h1 .l2 {
  display: block;
  font-style: italic;
  font-weight: 400;
  font-size: 78px;
  line-height: 1.02;
  letter-spacing: -0.025em;
  color: var(--text-secondary);
}
.oh .sub {
  left: 50%;
  top: 236px;
  width: 560px;
  transform: translateX(-50%);
  text-align: center;
  font-size: 16px;
  line-height: 1.48;
  color: var(--text-secondary);
}
.oh .cta-row {
  left: 0;
  right: 0;
  top: 304px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  z-index: 20;
}

/* 3D Scene & Orbital Ring */
.oh .scene {
  left: 0;
  top: 0;
  width: 1440px;
  height: 880px;
  perspective: 1980px;
  perspective-origin: 720px 640px;
  pointer-events: none;
}
.oh .world {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}
.oh .man {
  position: absolute;
  left: 50%;
  bottom: 0;
  height: 505px;
  width: auto;
  max-width: none;
  transform: translateX(-50%) translateZ(0);
  pointer-events: none;
  user-select: none;
}
.oh .ringwrap {
  position: absolute;
  left: 720px;
  top: 710px;
  width: 0;
  height: 0;
  transform-style: preserve-3d;
}
.oh .orb {
  position: absolute;
  left: 0;
  top: 0;
  transform-style: preserve-3d;
  transform: rotateX(12deg) rotateZ(-2.2deg);
}
.oh .spin,
.oh .pnl {
  position: absolute;
  left: 0;
  top: 0;
  transform-style: preserve-3d;
}
.oh .path {
  position: absolute;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--border-strong);
  clip-path: inset(0 0 50% 0);
}
.oh .st {
  position: absolute;
  overflow: hidden;
  transition: opacity 350ms var(--ease-out);
}
.oh .pn {
  position: absolute;
  left: 0;
  top: 0;
  border-radius: 12px;
  overflow: hidden;
}
.oh .pn.cardface {
  background: var(--bg-card);
  box-shadow: inset 0 0 0 1px var(--border-strong);
}
.oh .pn.tile {
  background-color: var(--bg-raised);
  background-size: cover;
  background-position: top center;
  box-shadow: inset 0 0 0 1px var(--border-strong);
}
.oh .pn.mat {
  background: var(--bg-raised);
  box-shadow: inset 0 0 0 1px var(--border-hairline);
}
.oh .pn .ct {
  position: absolute;
  inset: 0;
  transition: opacity 280ms var(--ease-out);
}
.oh .bk .pn .ct {
  opacity: 0;
}
.oh .bk .pn,
.oh .bk .pn.tile,
.oh .bk .pn.mat {
  background: var(--bg-raised) !important;
  background-image: none !important;
  box-shadow: inset 0 0 0 1px var(--border-hairline) !important;
}
.oh .pn i {
  position: absolute;
  left: 16px;
  top: 50%;
  width: 28px;
  height: 28px;
  margin-top: -14px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: var(--accent-soft);
  border: 1px solid var(--accent-border);
  color: var(--accent);
}
.oh .pn i svg {
  width: 14px;
  height: 14px;
}
.oh .pn b {
  position: absolute;
  left: 54px;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.015em;
  color: var(--text-primary);
  line-height: 20px;
  white-space: nowrap;
}
.oh .pn small {
  position: absolute;
  left: 54px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-muted);
  white-space: nowrap;
}

/* Guide lines */
.oh .lines {
  left: 0;
  top: 0;
  width: 1440px;
  height: 880px;
  pointer-events: none;
  overflow: visible;
}
.oh .lines path {
  fill: none;
  stroke: var(--border-strong);
  stroke-width: 1;
}

/* Side callouts */
.oh .sidecard {
  position: absolute;
  border-radius: 16px;
  background: var(--bg-card);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-float);
  padding: 20px;
}
.oh .cardL {
  left: 84px;
  top: 210px;
  width: 224px;
  transform: rotate(-4deg);
}
.oh .cardR {
  right: 84px;
  top: 284px;
  width: 224px;
  transform: rotate(4deg);
}

/* Editorial circular seal */
.oh .seal {
  right: 84px;
  top: 120px;
  width: 88px;
  height: 88px;
  pointer-events: none;
}
.oh .seal .orb-text {
  width: 88px;
  height: 88px;
  animation: oh-seal-spin 36s linear infinite;
}
.oh .seal text {
  font-family: var(--font-mono);
  font-size: 7.4px;
  font-weight: 500;
  letter-spacing: 0.16em;
  fill: var(--text-muted);
}
.oh .seal .center-mark {
  position: absolute;
  left: 34px;
  top: 34px;
  width: 20px;
  height: 20px;
  color: var(--accent);
}
@keyframes oh-seal-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .oh .seal .orb-text {
    animation: none;
  }
}

/* Corner metadata */
.oh .corner-line {
  width: 28px;
  height: 1px;
  background: var(--border-strong);
}
`;

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildPanelInner(
  kind: "card" | "tile" | "mat",
  extra: string | undefined,
  widthPx: string,
  heightPx: number
): string {
  if (kind === "card" && extra) {
    const item = MILESTONES.find((m) => m.id === extra);
    if (item) {
      const iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${item.iconPath}" /></svg>`;
      return `<div class="pn cardface" style="width:${widthPx}px;height:${heightPx}px;"><div class="ct"><i>${iconSvg}</i><b style="top:${heightPx / 2 - 20}px">${escapeHtml(item.title)}</b><small style="top:${heightPx / 2 + 4}px">${escapeHtml(item.subtitle)}</small></div></div>`;
    }
  }
  if (kind === "tile" && extra && PROJECT_TILES[extra]) {
    return `<div class="pn tile" style="width:${widthPx}px;height:${heightPx}px;background-image:url(${PROJECT_TILES[extra]});"></div>`;
  }
  return `<div class="pn mat" style="width:${widthPx}px;height:${heightPx}px;"></div>`;
}

export function OrbitHero({ ringSeconds = 52 }: { ringSeconds?: number }) {
  const { theme } = useTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);

  const portraitSrc =
    theme === "dark" ? PROFILE.cutoutDark : PROFILE.cutoutLight;

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const updateScale = (width: number) => {
      const scale = Math.min(width, 1440) / 1440;
      el.style.setProperty("--oh-s", String(scale));
    };
    updateScale(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => {
      updateScale(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const rootEl = rootRef.current;
    const spin = spinRef.current;
    if (!rootEl || !spin || !spin.parentNode) return;

    const R = 340;
    const MAXSTEP = 3.4;
    const SPEED = 360 / ringSeconds;

    spin.innerHTML = "";
    spin.parentNode.querySelector(".path")?.remove();

    const track = document.createElement("div");
    track.className = "path";
    track.style.cssText = `width:${2 * (R + 3)}px;height:${2 * (R + 3)}px;left:${-(R + 3)}px;top:${-(R + 3)}px;transform:translateY(-48px) rotateX(90deg)`;
    spin.parentNode.insertBefore(track, spin);

    const panels = RING_PANELS.map((p) => {
      const [phi, arc, y, h, kind, extra] = p;
      const n = Math.ceil(arc / MAXSTEP);
      const d = arc / n;
      const rad = Math.PI / 180;
      const W = R * arc * rad;
      const slice = W / n;
      const chord = 2 * R * Math.sin((d * rad) / 2) + 1.2;

      const el = document.createElement("div");
      el.className = "pnl";
      let html = "";
      for (let i = 0; i < n; i++) {
        const a = phi - arc / 2 + d * (i + 0.5);
        const stripLeft = (-chord / 2).toFixed(2);
        const stripTop = y - h / 2;
        const tz = (R * Math.cos((d * rad) / 2)).toFixed(2);
        const innerLeft = (-(i * slice) - (chord - slice) / 2).toFixed(2);
        html += `<div class="st" style="width:${chord.toFixed(2)}px;height:${h}px;left:${stripLeft}px;top:${stripTop}px;transform:rotateY(${a.toFixed(3)}deg) translateZ(${tz}px)"><div style="position:absolute;top:0;left:${innerLeft}px">${buildPanelInner(kind, extra, W.toFixed(1), h)}</div></div>`;
      }
      el.innerHTML = html;
      spin.appendChild(el);
      return { el, phi, back: null as boolean | null };
    });

    const place = (angle: number) => {
      spin.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
      panels.forEach((p) => {
        const isBack = Math.cos(((p.phi + angle) * Math.PI) / 180) < 0.02;
        if (isBack !== p.back) {
          p.back = isBack;
          p.el.classList.toggle("bk", isBack);
        }
      });
    };

    place(0);

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      return () => {
        track.remove();
      };
    }

    let raf = 0;
    let isVisible = true;
    let accumulatedDeg = 0;
    let lastTime = performance.now();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          lastTime = performance.now();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(rootEl);

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      if (isVisible) {
        accumulatedDeg += dt * SPEED;
        place(accumulatedDeg);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      track.remove();
    };
  }, [ringSeconds]);

  return (
    <section aria-label="Introduction" className="w-full bg-page">
      <style>{STAGE_CSS}</style>

      {/* Desktop / Tablet 3D Editorial Stage */}
      <div className="hidden md:block">
        <div ref={rootRef} className="oh">
          <div className="oh-stage">
            <p className="abs eyebrow">
              01 · {PROFILE.roleTitle} · Universitas Airlangga
            </p>

            <h1 className="abs h1">
              <span className="l1">{PROFILE.name}</span>
              <span className="l2">AI &amp; data systems</span>
            </h1>

            <p className="abs sub">{PROFILE.heroSummary}</p>

            <div className="abs cta-row">
              <Link
                href="/projects"
                className="h-12 px-6 rounded-[10px] bg-ink text-page text-[15px] font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity duration-150"
              >
                <span>View projects</span>
                <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
              <Link
                href="/profile"
                className="h-12 px-6 rounded-[10px] bg-card border border-strong text-ink text-[15px] font-medium inline-flex items-center gap-2 hover:bg-raised transition-colors duration-150"
              >
                <span>Explore profile</span>
                <ArrowUpRight size={16} strokeWidth={1.5} className="text-muted" />
              </Link>
            </div>

            {/* Subtle static guide curves */}
            <svg className="abs lines" viewBox="0 0 1440 880" aria-hidden="true">
              <path d="M196 376C196 456 248 524 410 540" />
              <path d="M1244 450C1240 510 1196 558 1030 572" />
            </svg>

            {/* 3D Portrait & Orbital Cards */}
            <div className="abs scene">
              <div className="world">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="man"
                  src={portraitSrc}
                  alt="Faiz Iqbal Itishom"
                />
                <div className="ringwrap">
                  <div className="orb">
                    <div className="spin" ref={spinRef} />
                  </div>
                </div>
              </div>
            </div>

            {/* Left Callout Card */}
            <div className="sidecard cardL">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  01
                </span>
                <span className="w-7 h-7 rounded-[7px] bg-accent-soft border border-accent-border text-accent inline-flex items-center justify-center">
                  <Gauge size={15} strokeWidth={1.5} />
                </span>
              </div>
              <p className="font-mono text-[20px] font-medium text-ink tabular-nums tracking-[-0.02em] mb-1.5">
                53% → 98%
              </p>
              <p className="text-[13px] leading-snug text-secondary">
                SpareKit availability · CALIBER 2026 (1st of 120 teams)
              </p>
            </div>

            {/* Right Callout Card */}
            <div className="sidecard cardR">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  02
                </span>
                <div className="flex items-center -space-x-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/experience/airnav-logo.webp"
                    alt=""
                    className="w-6 h-6 rounded-full bg-[#fdfbf7] border border-hairline object-contain p-0.5"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/experience/iris-logo.webp"
                    alt=""
                    className="w-6 h-6 rounded-full bg-[#fdfbf7] border border-hairline object-contain p-0.5"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/experience/unair-logo.webp"
                    alt=""
                    className="w-6 h-6 rounded-full bg-[#fdfbf7] border border-hairline object-contain p-0.5"
                  />
                </div>
              </div>
              <p className="font-mono text-[19px] font-medium text-ink tabular-nums tracking-[-0.02em] mb-1.5">
                {STATS.externalPodiums} podiums
              </p>
              <p className="text-[13px] leading-snug text-secondary">
                {STATS.firstPlaces}× 1st place across national &amp; international
                data competitions
              </p>
            </div>

            {/* Top-Right Editorial Seal */}
            <div className="abs seal" aria-hidden="true">
              <svg className="orb-text" viewBox="0 0 90 90">
                <defs>
                  <path
                    id="oh-seal-path"
                    d="M45 45m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0"
                  />
                </defs>
                <text>
                  <textPath
                    href="#oh-seal-path"
                    startOffset="0"
                    textLength="220"
                  >
                    AI &amp; DATA SYSTEMS • GEOAI • SURABAYA •{" "}
                  </textPath>
                </text>
              </svg>
              <svg className="center-mark" viewBox="0 0 20 20" fill="none">
                <path
                  d="M10 2v16M2 10h16M5.5 5.5l9 9M14.5 5.5l-9 9"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Bottom-Left Corner */}
            <div className="abs left-[84px] bottom-[48px] space-y-2">
              <div className="corner-line" />
              <p className="font-mono text-[12px] text-muted tabular-nums">
                Universitas Airlangga · GPA {PROFILE.gpa} · Class of 2027
              </p>
              <p className="text-[13px] text-secondary">
                PT SPIL · AirNav Indonesia · IRIS Unair
              </p>
            </div>

            {/* Bottom-Right Corner */}
            <div className="abs right-[84px] bottom-[48px] text-right space-y-2">
              <div className="corner-line ml-auto" />
              <p className="font-mono text-[12px] text-muted">
                {PROFILE.location}
              </p>
              <p className="text-[13px] text-secondary">
                {PROFILE.availability}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Clean Vertical Editorial Hero */}
      <div className="block md:hidden w-full max-w-full overflow-x-hidden px-5 pt-8 pb-10 space-y-6">
        <div className="space-y-4 min-w-0">
          <p className="font-mono text-[12px] text-muted">
            01 · {PROFILE.roleTitle}, Unair
          </p>
          <h1 className="font-serif text-[38px] leading-[1.04] tracking-[-0.025em] text-ink font-medium">
            {PROFILE.name}
            <span className="block italic font-normal text-secondary text-[32px] mt-1">
              AI &amp; data systems
            </span>
          </h1>
          <p className="text-[15px] leading-[1.55] text-secondary">
            {PROFILE.heroSummary}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/projects"
              className="h-11 px-5 rounded-[10px] bg-ink text-page text-[14px] font-medium inline-flex items-center gap-2"
            >
              <span>View projects</span>
              <ArrowRight size={15} strokeWidth={1.5} />
            </Link>
            <Link
              href="/profile"
              className="h-11 px-5 rounded-[10px] bg-card border border-strong text-ink text-[14px] font-medium inline-flex items-center gap-2"
            >
              <span>Explore profile</span>
              <ArrowUpRight size={15} strokeWidth={1.5} className="text-muted" />
            </Link>
          </div>
        </div>

        {/* Portrait Cutout Stage */}
        <div className="relative rounded-[16px] bg-raised/60 border border-hairline pt-6 px-4 flex justify-center overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={portraitSrc}
            alt="Faiz Iqbal Itishom"
            className="h-[300px] w-auto object-contain"
          />
        </div>

        {/* Key Figures */}
        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0 rounded-[12px] bg-card border border-hairline p-3.5">
            <p className="font-mono text-[11px] text-muted mb-1">CALIBER 2026</p>
            <p className="font-mono text-[15px] font-medium text-ink tabular-nums">
              53% → 98%
            </p>
            <p className="text-[12px] text-secondary mt-1 leading-snug">
              1st of 120 teams · SpareKit
            </p>
          </div>
          <div className="min-w-0 rounded-[12px] bg-card border border-hairline p-3.5">
            <p className="font-mono text-[11px] text-muted mb-1">Track record</p>
            <p className="font-mono text-[15px] font-medium text-ink tabular-nums">
              {STATS.externalPodiums} podiums
            </p>
            <p className="text-[12px] text-secondary mt-1 leading-snug">
              {STATS.firstPlaces}× 1st place · GPA {PROFILE.gpa}
            </p>
          </div>
        </div>

        {/* Scrollable Milestone Strip */}
        <div className="w-full min-w-0 flex gap-3 overflow-x-auto pb-2">
          {MILESTONES.map((item) => (
            <div
              key={item.id}
              className="shrink-0 w-[200px] rounded-[12px] bg-card border border-hairline p-3.5 flex items-center gap-3"
            >
              <span className="w-8 h-8 rounded-[7px] bg-accent-soft border border-accent-border text-accent inline-flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <path d={item.iconPath} />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-ink truncate">
                  {item.title}
                </p>
                <p className="font-mono text-[12px] text-muted truncate">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default OrbitHero;
