"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";

interface HeroKeyVisualCanvasProps {
  className?: string;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fillStyle: string,
  alpha = 1,
  rotation = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawEightPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fillStyle: string,
  alpha = 1
) {
  drawFourPointStar(ctx, cx, cy, outerR, innerR, fillStyle, alpha, 0);
  drawFourPointStar(
    ctx,
    cx,
    cy,
    outerR * 0.68,
    innerR * 0.85,
    fillStyle,
    alpha * 0.85,
    Math.PI / 4
  );
}

/** Dark Mode — KV 03: SuperNova Astrolabe (Celestial Night + Tartan Perimeter) */
function drawDarkAstrolabe(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  const bg = "#0A1026";
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle perimeter-masked Suisei tartan coordinate lattice
  ctx.save();
  const step = Math.max(32, Math.round(w / 32));
  for (let x = 0; x < w; x += step) {
    ctx.strokeStyle = "rgba(93, 126, 168, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();

    ctx.strokeStyle = "rgba(37, 74, 122, 0.12)";
    ctx.beginPath();
    ctx.moveTo(x + step / 2, 0);
    ctx.lineTo(x + step / 2, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += step) {
    ctx.strokeStyle = "rgba(93, 126, 168, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Radial center calm mask for hero typography & portrait clarity
  const mask = ctx.createRadialGradient(
    w * 0.5,
    h * 0.44,
    w * 0.14,
    w * 0.5,
    h * 0.44,
    w * 0.54
  );
  mask.addColorStop(0, "rgba(10, 16, 38, 0.98)");
  mask.addColorStop(0.65, "rgba(10, 16, 38, 0.68)");
  mask.addColorStop(1, "rgba(10, 16, 38, 0)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  const scale = Math.min(w, h) / 720;

  // Primary Eccentric Brass Astrolabe (Right Flank)
  ctx.save();
  ctx.translate(w * 0.85, h * 0.56);
  ctx.scale(scale, scale);

  const ringColor = "#D4B06A";
  const subRing = "#254A7A";
  const muteRing = "#5D7EA8";

  ctx.strokeStyle = subRing;
  ctx.globalAlpha = 0.62;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 316, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ringColor;
  ctx.globalAlpha = 0.48;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(0, 0, 272, 0, Math.PI * 2);
  ctx.stroke();

  // 120 calibrated radial degree ticks
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const r1 = 272;
    const r2 = isMajor ? 254 : isMid ? 261 : 266;
    ctx.strokeStyle = isMajor ? ringColor : muteRing;
    ctx.globalAlpha = isMajor ? 0.68 : 0.28;
    ctx.lineWidth = isMajor ? 1.3 : 0.85;
    ctx.beginPath();
    ctx.moveTo(Math.cos(rad) * r1, Math.sin(rad) * r1);
    ctx.lineTo(Math.cos(rad) * r2, Math.sin(rad) * r2);
    ctx.stroke();
  }

  // Inclined elliptical comet orbit
  ctx.save();
  ctx.rotate(-0.44);
  ctx.strokeStyle = ringColor;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 344, 122, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Crosshair axes
  ctx.strokeStyle = muteRing;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-336, 0);
  ctx.lineTo(336, 0);
  ctx.moveTo(0, -336);
  ctx.lineTo(0, 336);
  ctx.stroke();

  // Crisp 8-point brass compass star
  drawEightPointStar(ctx, 0, 0, 52, 8, ringColor, 0.88);
  ctx.globalAlpha = 1;
  ctx.fillStyle = bg;
  ctx.strokeStyle = "#F8F6EE";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Secondary Counterbalance Orbital Arc (Lower Left)
  ctx.save();
  ctx.translate(w * 0.085, h * 0.77);
  ctx.scale(scale, scale);
  ctx.strokeStyle = subRing;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, 198, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ringColor;
  ctx.globalAlpha = 0.36;
  ctx.setLineDash([4, 9]);
  ctx.beginPath();
  ctx.arc(0, 0, 164, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  drawFourPointStar(ctx, 0, 0, 16, 2.9, "#F0D79A", 0.88);
  ctx.restore();

  // Corner L-registration marks
  ctx.save();
  ctx.strokeStyle = "rgba(212, 176, 106, 0.36)";
  ctx.lineWidth = 1.2;
  const m = Math.max(20, Math.round(w * 0.022));
  const len = 18;
  const corners: [number, number, number, number, number, number][] = [
    [m, m + len, m, m, m + len, m],
    [w - m, m + len, w - m, m, w - m - len, m],
    [m, h - m - len, m, h - m, m + len, h - m],
    [w - m, h - m - len, w - m, h - m, w - m - len, h - m],
  ];
  corners.forEach(([x1, y1, x2, y2, x3, y3]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
  });
  ctx.restore();

  // Seamless bottom dissolve into --bg-page
  const fade = ctx.createLinearGradient(0, h * 0.84, 0, h);
  fade.addColorStop(0, "rgba(10, 16, 38, 0)");
  fade.addColorStop(1, bg);
  ctx.fillStyle = fade;
  ctx.fillRect(0, h * 0.84, w, h * 0.16);
}

/** Light Mode — KV 05: Prismatic Ribbon Veil (Crisp Porcelain + Iridescent Film) */
function drawLightPrismaticVeil(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  const bg = "#FAFCFF";
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const ribbonCount = 16;
  const palette = ["#E1EDF6", "#E4E2F8", "#D5D9F2", "#C7D6F7", "#ABC0F6"];

  for (let i = 0; i < ribbonCount; i++) {
    const t = i / (ribbonCount - 1);
    const yOff = (t - 0.5) * h * 0.23;
    const xShift = (t - 0.5) * w * 0.08;

    const g = ctx.createLinearGradient(0, h * 0.9, w, h * 0.22);
    g.addColorStop(0, palette[i % palette.length]);
    g.addColorStop(0.55, palette[(i + 2) % palette.length]);
    g.addColorStop(1, palette[(i + 4) % palette.length]);

    ctx.save();
    ctx.globalAlpha = 0.22 + (1 - Math.abs(t - 0.5)) * 0.32;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-w * 0.05, h * 0.96 + yOff * 0.45);
    ctx.bezierCurveTo(
      w * 0.25 + xShift,
      h * 0.85 + yOff * 0.7,
      w * 0.55 + xShift,
      h * 0.82 + yOff * 0.5,
      w * 1.04,
      h * (0.28 + t * 0.21)
    );
    ctx.lineTo(w * 1.04, h * (0.40 + t * 0.23));
    ctx.bezierCurveTo(
      w * 0.58 + xShift,
      h * 0.90 + yOff * 0.55,
      w * 0.26 + xShift,
      h * 0.96 + yOff * 0.75,
      -w * 0.05,
      h * 1.04 + yOff * 0.45
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Crisp optical fold specular ridges
  const ridges = [
    { dy: 0, width: 1.5, alpha: 0.95, color: "#FFFFFF" },
    { dy: 26, width: 1.1, alpha: 0.34, color: "#274C9B" },
    { dy: -32, width: 1.25, alpha: 0.85, color: "#FFFFFF" },
  ];
  ridges.forEach((rd) => {
    ctx.save();
    ctx.strokeStyle = rd.color;
    ctx.globalAlpha = rd.alpha;
    ctx.lineWidth = rd.width;
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.99 + rd.dy * 0.4);
    ctx.bezierCurveTo(
      w * 0.30,
      h * 0.86 + rd.dy * 0.7,
      w * 0.60,
      h * 0.79 + rd.dy * 0.6,
      w * 1.02,
      h * 0.28 + rd.dy
    );
    ctx.stroke();
    ctx.restore();
  });

  // Subtle lower-right secondary corner prism fold
  ctx.save();
  const foldG = ctx.createLinearGradient(w * 0.74, h, w, h * 0.58);
  foldG.addColorStop(0, "rgba(250, 252, 255, 0)");
  foldG.addColorStop(0.5, "rgba(228, 226, 248, 0.58)");
  foldG.addColorStop(1, "rgba(171, 192, 246, 0.56)");
  ctx.fillStyle = foldG;
  ctx.beginPath();
  ctx.moveTo(w * 0.72, h);
  ctx.quadraticCurveTo(w * 0.85, h * 0.78, w * 1.02, h * 0.58);
  ctx.lineTo(w * 1.02, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Crisp 4-point star glints on upper fold
  drawFourPointStar(ctx, w * 0.835, h * 0.51, 11, 2.0, "#274C9B", 0.72);
  drawFourPointStar(ctx, w * 0.925, h * 0.38, 8, 1.5, "#FFFFFF", 0.95);

  // Seamless bottom fade into --bg-page
  const fade = ctx.createLinearGradient(0, h * 0.86, 0, h);
  fade.addColorStop(0, "rgba(250, 252, 255, 0)");
  fade.addColorStop(1, bg);
  ctx.fillStyle = fade;
  ctx.fillRect(0, h * 0.86, w, h * 0.14);
}

/**
 * Dual-mode high-DPI Hero Key Visual canvas:
 * - Dark mode: KV 03 SuperNova Astrolabe
 * - Light mode: KV 05 Prismatic Ribbon Veil
 */
export function HeroKeyVisualCanvas({ className }: HeroKeyVisualCanvasProps) {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const paint = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (theme === "dark") {
        drawDarkAstrolabe(ctx, rect.width, rect.height);
      } else {
        drawLightPrismaticVeil(ctx, rect.width, rect.height);
      }
    };

    paint();
    const ro = new ResizeObserver(() => requestAnimationFrame(paint));
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none block w-full h-full select-none",
        className
      )}
    />
  );
}

export default HeroKeyVisualCanvas;
