"use client";

import React, { useState } from "react";
import { cn, formatCurrency } from "@/lib/utils";

interface TrendPoint {
  month: string;
  won: number;
  forecast: number;
  quota?: number;
  count: number;
}

export function RevenueTrendChart({
  data,
  height = 240,
  showQuota = false,
}: {
  data: TrendPoint[];
  height?: number;
  showQuota?: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);

  const maxVal = Math.max(
    ...data.flatMap((d) => [d.won, d.forecast, showQuota ? d.quota ?? 0 : 0]),
    50000
  );
  const niceMax = Math.ceil(maxVal / 25000) * 25000;

  return (
    <div className="w-full">
      <div className="relative" style={{ height }}>
        {/* Horizontal gridlines */}
        {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
          <div
            key={ratio}
            className="pointer-events-none absolute left-0 right-0 flex items-center"
            style={{ bottom: `${ratio * 100}%` }}
          >
            <span className="w-12 shrink-0 pr-2 text-right text-[10px] font-medium text-slate-400">
              {formatCurrency(niceMax * ratio, true)}
            </span>
            <div className="h-px flex-1 border-b border-dashed border-slate-200 dark:border-slate-700/70" />
          </div>
        ))}

        {/* Bars */}
        <div className="absolute inset-0 left-12 flex items-end justify-around gap-2 px-2">
          {data.map((point, idx) => {
            const wonPct = (point.won / niceMax) * 100;
            const forecastPct = (point.forecast / niceMax) * 100;
            const isHovered = hovered === idx;

            return (
              <div
                key={point.month}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className="relative flex h-full flex-1 flex-col items-center justify-end"
              >
                {/* Hover Tooltip */}
                {isHovered && (
                  <div className="animate-fade-scale-in pointer-events-none absolute bottom-[calc(100%-8px)] z-20 min-w-[148px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-xl">
                    <div className="mb-1 font-semibold text-slate-900">
                      {point.month}
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        Won
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(point.won)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <span className="h-2 w-2 rounded-full bg-indigo-500" />
                        Forecast
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(point.forecast)}
                      </span>
                    </div>
                    {showQuota && point.quota != null && (
                      <div className="mt-0.5 flex items-center justify-between gap-3 border-t border-slate-100 pt-1">
                        <span className="text-slate-400">Target</span>
                        <span className="font-medium text-slate-600">
                          {formatCurrency(point.quota)}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div
                  className={cn(
                    "flex h-full w-full max-w-[54px] items-end justify-center gap-1.5 rounded-t-xl px-1 transition-colors",
                    isHovered && "bg-slate-100/70"
                  )}
                >
                  <div
                    className="w-1/2 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-500"
                    style={{ height: `${Math.max(wonPct, point.won > 0 ? 3 : 0)}%` }}
                  />
                  <div
                    className="w-1/2 rounded-t-md bg-gradient-to-t from-indigo-600 to-indigo-400 transition-all duration-500"
                    style={{
                      height: `${Math.max(forecastPct, point.forecast > 0 ? 3 : 0)}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* X-axis labels */}
      <div className="mt-2.5 flex pl-12">
        {data.map((point) => (
          <div
            key={point.month}
            className="flex-1 text-center text-[11px] font-medium text-slate-500"
          >
            {point.month}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
          Closed Won Revenue
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
          Weighted Forecast
        </span>
        {showQuota && (
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
            Monthly Target: {formatCurrency(data[0]?.quota ?? 0)}
          </span>
        )}
      </div>
    </div>
  );
}
