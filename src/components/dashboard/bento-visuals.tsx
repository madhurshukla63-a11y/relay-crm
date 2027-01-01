"use client";

import React, { useState } from "react";
import { cn, formatCurrency } from "@/lib/utils";

/** Circular Emerald Ring Gauge (matches reference "Court Utilization 78%") */
export function RingGauge({
  percentage,
  size = 112,
  strokeWidth = 9,
  label,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-emerald-100 dark:text-emerald-950/70"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#relay-ring-grad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700 ease-out"
        />
        <defs>
          <linearGradient id="relay-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold tracking-tight text-slate-900 tabular-nums">
          {label ?? `${clamped}%`}
        </span>
      </div>
    </div>
  );
}

/** Segmented Vertical Pill Meter (matches reference "Season Performance 2,099 Points") */
export function SegmentedMeter({
  percentage,
  totalBars = 24,
  targetLabel,
}: {
  percentage: number;
  totalBars?: number;
  targetLabel?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const filledCount = Math.round((clamped / 100) * totalBars);

  return (
    <div className="flex items-end gap-2">
      <div className="flex flex-1 items-end gap-[5px]">
        {Array.from({ length: totalBars }, (_, idx) => {
          const filled = idx < filledCount;
          return (
            <div
              key={idx}
              className={cn(
                "h-9 flex-1 rounded-full transition-all duration-500",
                filled
                  ? "bg-gradient-to-t from-emerald-600 to-emerald-400"
                  : "bg-slate-200/80 dark:bg-slate-700/60"
              )}
            />
          );
        })}
      </div>
      {targetLabel && (
        <span className="shrink-0 pb-0.5 text-xs font-semibold text-slate-400 tabular-nums">
          {targetLabel}
        </span>
      )}
    </div>
  );
}

/** Translucent White Pill Sparkline (matches reference "Leaderboard Reach 12,480 views") */
export function HeroPillBars({ values }: { values: number[] }) {
  const fallback = [35, 52, 44, 68, 56, 75, 62, 82, 70, 88, 65, 92, 78, 84, 58, 72, 95, 80, 68, 86, 74, 90, 66, 79];
  const series =
    values.length >= 6
      ? Array.from({ length: 24 }, (_, i) => {
          const base = values[i % values.length];
          const wave = ((i * 37) % 28) + 22;
          return Math.max(base, wave);
        })
      : fallback;
  const max = Math.max(...series, 1);

  return (
    <div className="flex h-10 items-end gap-[5px]">
      {series.map((val, idx) => {
        const pct = Math.max(22, Math.round((val / max) * 100));
        return (
          <div
            key={idx}
            className="flex-1 rounded-full bg-white/75 backdrop-blur-sm transition-all duration-500"
            style={{
              height: `${pct}%`,
              opacity: 0.45 + (pct / 100) * 0.55,
            }}
          />
        );
      })}
    </div>
  );
}

/** Emerald Frosted Dotted Matrix Chart (matches reference bottom-right dotted wave card) */
export function DotMatrixTrend({
  data,
}: {
  data: Array<{ month: string; won: number; forecast: number; count: number }>;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxDots = 9;
  const maxVal = Math.max(...data.map((d) => Math.max(d.won, d.forecast)), 1);

  return (
    <div className="relative flex h-full flex-col justify-end">
      {/* Decorative subtle rings like reference */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border border-white/25" />
      <div className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 rounded-full border border-white/20" />

      <div className="relative z-10 flex items-end justify-between gap-3 pt-6">
        {data.map((point, idx) => {
          const wonDots = Math.max(point.won > 0 ? 1 : 0, Math.round((point.won / maxVal) * maxDots));
          const fcDots = Math.max(
            point.forecast > 0 ? 1 : 0,
            Math.round((point.forecast / maxVal) * maxDots)
          );
          const isHovered = hovered === idx;

          return (
            <div
              key={point.month}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className="relative flex flex-1 flex-col items-center gap-2"
            >
              {isHovered && (
                <div className="animate-fade-scale-in pointer-events-none absolute -top-16 z-20 min-w-[132px] rounded-xl border border-white/40 bg-slate-950/90 px-3 py-2 text-[11px] text-white shadow-xl backdrop-blur">
                  <div className="font-bold text-emerald-300">{point.month}</div>
                  <div className="mt-0.5 flex justify-between gap-2">
                    <span className="text-white/70">Won</span>
                    <span className="font-semibold tabular-nums">{formatCurrency(point.won, true)}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-white/70">Fcst</span>
                    <span className="font-semibold tabular-nums">{formatCurrency(point.forecast, true)}</span>
                  </div>
                </div>
              )}

              <div className="flex items-end gap-1.5">
                {/* Won dot column */}
                <div className="flex flex-col-reverse gap-1">
                  {Array.from({ length: maxDots }, (_, row) => (
                    <span
                      key={row}
                      className={cn(
                        "h-2 w-2 rounded-full transition-all duration-300",
                        row < wonDots
                          ? isHovered
                            ? "scale-110 bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                            : "bg-white/95"
                          : "bg-white/15"
                      )}
                    />
                  ))}
                </div>
                {/* Forecast dot column */}
                <div className="flex flex-col-reverse gap-1">
                  {Array.from({ length: maxDots }, (_, row) => (
                    <span
                      key={row}
                      className={cn(
                        "h-2 w-2 rounded-full transition-all duration-300",
                        row < fcDots
                          ? isHovered
                            ? "scale-110 bg-emerald-100"
                            : "bg-white/55"
                          : "bg-white/10"
                      )}
                    />
                  ))}
                </div>
              </div>

              <span className="text-[11px] font-semibold text-white/90">
                {point.month}
              </span>
            </div>
          );
        })}
      </div>

      <div className="relative z-10 mt-4 flex items-center justify-between text-[11px] font-medium text-white/80">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white" />
            Closed Won
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/55" />
            Forecast
          </span>
        </div>
        <span className="text-white/70">Hover month</span>
      </div>
    </div>
  );
}
