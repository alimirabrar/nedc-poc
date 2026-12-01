"use client";
/*
 * Shared chart kit for the NEDC demo (Nama design system).
 * Built on recharts (already in package.json). All series colours come from
 * CHART below so every chart in the app reads as one system.
 *
 * Categorical order (validated for colour-blind separation on white):
 *   1 brand red  #EF3843   2 blue  #3B6FD8   3 teal  #14A38B
 *   4 violet     #9B5DE5   5 amber #E08A1E (always shown with labels)
 * "context" grey is used only for a baseline / "before" comparison series.
 */
import React, { useEffect, useRef, useState } from "react";

export const CHART = {
  red: "#EF3843",
  redDark: "#B81522",
  redSoft: "#FFE4E6",
  blue: "#3B6FD8",
  teal: "#14A38B",
  violet: "#9B5DE5",
  amber: "#E08A1E",
  context: "#B5B5AF",
  grid: "#EEEEEA",
  axis: "#8F8F89",
  ink: "#2C2D2A",
  good: "#0E9F6E",
  warn: "#D97706",
  bad: "#E11D48",
};
export const SERIES = [CHART.red, CHART.blue, CHART.teal, CHART.violet, CHART.amber];

export const axisProps = {
  tick: { fill: CHART.axis, fontSize: 11 },
  tickLine: false,
  axisLine: false,
} as const;

/* ---------- Tooltip ---------- */
export function ChartTooltip({ active, payload, label, unit = "", formatter }: any) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl bg-white/95 backdrop-blur border border-slate-200 shadow-pop px-3 py-2 text-[11px] min-w-[140px]">
      {label !== undefined && <div className="font-semibold text-slate-800 mb-1">{label}</div>}
      {payload
        .filter((p: any) => p.value !== undefined && p.value !== null && !String(p.dataKey).startsWith("_"))
        .map((p: any, i: number) => (
          <div key={i} className="flex items-center justify-between gap-3 py-0.5">
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.payload?.fill || p.stroke }} />
              {p.name}
            </span>
            <span className="font-semibold tabular-nums text-slate-800">
              {formatter ? formatter(p.value, p) : `${typeof p.value === "number" ? p.value.toLocaleString() : p.value}${unit}`}
            </span>
          </div>
        ))}
    </div>
  );
}

/* Dark variant for the X-Ray panel */
export function DarkTooltip({ active, payload, label, unit = "" }: any) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-[10px] text-slate-200 shadow-pop">
      {label !== undefined && <div className="font-semibold text-white mb-0.5">{label}</div>}
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex justify-between gap-3">
          <span className="text-slate-400">{p.name}</span>
          <span className="font-mono">{typeof p.value === "number" ? p.value.toLocaleString() : p.value}{unit}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- Legend (always text ink, colour on the swatch only) ---------- */
export function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
      {items.map((it) => (
        <span key={it.label} className="flex items-center gap-1.5">
          {it.dashed ? (
            <span className="w-4 border-t-2 border-dashed" style={{ borderColor: it.color }} />
          ) : (
            <span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: it.color }} />
          )}
          {it.label}
        </span>
      ))}
    </div>
  );
}

/* ---------- Animated number ---------- */
export function useCountUp(target: number, duration = 1100, decimals = 0) {
  const [val, setVal] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now();
    const begin = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = begin + (target - begin) * eased;
      setVal(v);
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return Number(val.toFixed(decimals));
}

export function CountUp({ value, decimals = 0, prefix = "", suffix = "", duration }: { value: number; decimals?: number; prefix?: string; suffix?: string; duration?: number }) {
  const v = useCountUp(value, duration, decimals);
  return (
    <span className="tabular-nums">
      {prefix}
      {v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

/* ---------- Radial gauge (SVG, animated sweep) ---------- */
export function RadialGauge({
  value,
  max = 100,
  size = 120,
  stroke = 10,
  color = CHART.red,
  track = "#F1F1EE",
  label,
  sub,
  decimals = 0,
  suffix = "%",
  dark = false,
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  label?: string;
  sub?: string;
  decimals?: number;
  suffix?: string;
  dark?: boolean;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const arc = c * 0.75; // 270° gauge
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(Math.max(0, Math.min(1, value / max))));
    return () => cancelAnimationFrame(id);
  }, [value, max]);
  return (
    <div className="relative inline-flex flex-col items-center" style={{ width: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-[225deg]">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${arc} ${c}`} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arc * shown} ${c}`}
          style={{ transition: "stroke-dasharray 1.2s cubic-bezier(.2,.8,.2,1)", filter: `drop-shadow(0 0 6px ${color}55)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ height: size }}>
        <div className={`font-bold tracking-tight ${dark ? "text-white" : "text-navy"}`} style={{ fontSize: size * 0.2 }}>
          <CountUp value={value} decimals={decimals} suffix={suffix} />
        </div>
        {sub && <div className={`text-[10px] ${dark ? "text-slate-400" : "text-slate-500"}`}>{sub}</div>}
      </div>
      {label && <div className={`-mt-3 text-[11px] font-semibold text-center ${dark ? "text-slate-300" : "text-slate-600"}`}>{label}</div>}
    </div>
  );
}

/* ---------- Gradient defs helper ---------- */
export function Grad({ id, color, from = 0.35, to = 0 }: { id: string; color: string; from?: number; to?: number }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={color} stopOpacity={from} />
      <stop offset="100%" stopColor={color} stopOpacity={to} />
    </linearGradient>
  );
}

/* ---------- Chart card header ---------- */
export function ChartHeader({ title, sub, right }: { title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
      <div>
        <div className="section-title">{title}</div>
        {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

/* Small "Live" pulse badge */
export function LiveBadge({ text = "Live" }: { text?: string }) {
  return (
    <span className="chip bg-brand-50 text-brand-700 border border-brand-200 text-[10px] font-semibold shrink-0">
      <span className="relative flex w-1.5 h-1.5">
        <span className="absolute inline-flex w-full h-full rounded-full bg-brand-500 opacity-75 animate-ping" />
        <span className="relative inline-flex w-1.5 h-1.5 rounded-full bg-brand-500" />
      </span>
      {text}
    </span>
  );
}

/* Recharts hydrates poorly during SSR; render charts only after mount. */
export function ClientOnly({ children, height }: { children: React.ReactNode; height: number }) {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  if (!m) return <div style={{ height }} className="rounded-xl bg-slate-50 animate-pulse" />;
  return <>{children}</>;
}
