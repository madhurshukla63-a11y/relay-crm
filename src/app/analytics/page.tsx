"use client";

import React, { useEffect, useState } from "react";
import {
  Download,
  Loader2,
  TrendingUp,
  Trophy,
  Target,
  Activity,
  Award,
} from "lucide-react";
import { avatarColor, cn, formatCurrency, getInitials } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/types";
import { RevenueTrendChart } from "@/components/charts/revenue-trend-chart";

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const maxFunnelVal = Math.max(...data.stageFunnel.map((s) => s.value), 1);
  const maxIndustry = Math.max(
    ...data.industryBreakdown.map((i) => i.openPipeline + i.wonRevenue),
    1
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Revenue Analytics
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Deep-dive forecasting, funnel conversion, lead source ROI, and rep performance.
          </p>
        </div>
        <a
          href="/api/export?entity=deals"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export Deals CSV
        </a>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Trophy className="h-4 w-4 text-emerald-500" />
            Total Closed Won
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(data.summary.totalRevenue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {data.summary.wonCount} won · avg {formatCurrency(data.summary.avgWonSize, true)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <TrendingUp className="h-4 w-4 text-indigo-500" />
            Weighted Forecast
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(data.summary.weightedForecast)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Out of {formatCurrency(data.summary.openPipeline, true)} open
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Target className="h-4 w-4 text-violet-500" />
            Overall Win Rate
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {data.summary.winRate}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {data.summary.wonCount} won / {data.summary.lostCount} lost
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Activity className="h-4 w-4 text-amber-500" />
            Logged Activities
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {data.summary.activitiesCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Across {data.summary.dealsCount} total deals
          </div>
        </div>
      </div>

      {/* Revenue trend */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Closed Revenue vs. Forecast
          </h2>
          <p className="text-xs text-slate-500">
            6-month rolling comparison against monthly target of{" "}
            {formatCurrency(data.summary.monthlyQuota)}
          </p>
        </div>
        <RevenueTrendChart data={data.monthlyTrend} height={260} showQuota />
      </section>

      {/* Funnel + Lead Sources */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-7">
          <h2 className="text-base font-semibold text-slate-900">
            Stage Distribution & Avg Deal Value
          </h2>
          <p className="mb-5 text-xs text-slate-500">
            Percentage share and value velocity across the pipeline
          </p>
          <div className="space-y-3.5">
            {data.stageFunnel.map((s) => (
              <div key={s.stage} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="font-semibold text-slate-900">{s.label}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {s.count} deals · avg {formatCurrency(s.avgValue, true)}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">
                    {formatCurrency(s.value)}{" "}
                    <span className="font-normal text-slate-400">({s.share}%)</span>
                  </div>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max((s.value / maxFunnelVal) * 100, s.value > 0 ? 4 : 0)}%`,
                      backgroundColor: s.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">
            Lead Source Conversion
          </h2>
          <p className="mb-5 text-xs text-slate-500">
            Contacts converting to paying customers by channel
          </p>
          <div className="space-y-3.5">
            {data.sourcePerformance.map((src) => (
              <div
                key={src.source}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-900">{src.label}</span>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                    {src.conversionRate}% conv.
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span>{src.contacts} contacts</span>
                  <span>{src.customers} customers</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{ width: `${src.conversionRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Rep Performance Leaderboard Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <Award className="h-4 w-4 text-indigo-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Sales Rep Performance
            </h2>
            <p className="text-xs text-slate-500">
              Win rates, weighted pipeline coverage, and quota attainment
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Rep</th>
                <th className="px-4 py-3 text-right">Won Revenue</th>
                <th className="px-4 py-3 text-right">Open Pipeline</th>
                <th className="px-4 py-3 text-right">Weighted</th>
                <th className="px-4 py-3 text-center">W / L / Open</th>
                <th className="px-4 py-3 text-center">Win Rate</th>
                <th className="px-5 py-3">Quota Attainment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.leaderboard.map((rep) => (
                <tr key={rep.owner} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold",
                          avatarColor(rep.owner)
                        )}
                      >
                        {getInitials(rep.owner)}
                      </div>
                      <span className="font-semibold text-slate-900">
                        {rep.owner}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-600">
                    {formatCurrency(rep.wonRevenue)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800">
                    {formatCurrency(rep.openPipeline)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500">
                    {formatCurrency(rep.weightedPipeline)}
                  </td>
                  <td className="px-4 py-3 text-center text-xs font-medium text-slate-600">
                    {rep.wonCount} / {rep.lostCount} / {rep.openCount}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                      {rep.winRate}%
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                          style={{ width: `${Math.min(100, rep.attainment)}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-800">
                        {rep.attainment}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Industry + Lost Reasons */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-7">
          <h2 className="text-base font-semibold text-slate-900">
            Revenue by Industry
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Combined open pipeline and closed-won revenue per sector
          </p>
          <div className="space-y-3">
            {data.industryBreakdown.map((ind) => {
              const total = ind.openPipeline + ind.wonRevenue;
              return (
                <div key={ind.industry} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {ind.industry}{" "}
                      <span className="font-normal text-slate-400">
                        ({ind.companies} acct{ind.companies === 1 ? "" : "s"})
                      </span>
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(total, true)}{" "}
                      <span className="font-normal text-emerald-600">
                        ({formatCurrency(ind.wonRevenue, true)} won)
                      </span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{
                        width: `${Math.max((total / maxIndustry) * 100, total > 0 ? 4 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">
            Closed-Lost Reasons
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Why lost opportunities didn&apos;t close
          </p>
          {data.lostReasons.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
              No lost deals recorded yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.lostReasons.map((r) => (
                <div
                  key={r.reason}
                  className="flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50/50 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {r.reason}
                    </div>
                    <div className="text-xs text-slate-500">
                      {r.count} deal{r.count === 1 ? "" : "s"}
                    </div>
                  </div>
                  <span className="text-sm font-bold text-rose-600">
                    {formatCurrency(r.value)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
