"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  TrendingUp,
  Trophy,
  CheckSquare,
  ArrowRight,
  Plus,
  Loader2,
  Target,
  Clock,
  BarChart3,
  Flame,
  AlertTriangle,
} from "lucide-react";
import { avatarColor, cn, formatCurrency, formatShortDate, getInitials } from "@/lib/utils";
import type { DashboardData, DealSummary, TaskSummary } from "@/lib/types";
import { PriorityBadge, StageBadge } from "@/components/ui/badge";
import { TaskItem } from "@/components/task-item";
import { ActivityTimeline } from "@/components/activity-timeline";
import { RevenueTrendChart } from "@/components/charts/revenue-trend-chart";
import { DealModal } from "@/components/modals/deal-modal";
import { TaskModal } from "@/components/modals/task-modal";
import { useToast } from "@/components/ui/toast";

export default function DashboardPage() {
  const { toast } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [followUpDeal, setFollowUpDeal] = useState<DealSummary | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleTask = async (task: TaskSummary) => {
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "COMPLETED" }),
    });
    if (res.ok) {
      toast("Task completed & logged");
      load();
    }
  };

  if (loading && !data) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const kpis = data?.kpis;
  const maxStageValue = Math.max(
    ...(data?.stageBreakdown.map((s) => s.value) ?? [1]),
    1
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Revenue Command Center
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Live pipeline health, quarterly quota pace, and team execution.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/analytics"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <BarChart3 className="h-3.5 w-3.5 text-indigo-500" />
            Deep Analytics
          </Link>
          <Link
            href="/pipeline"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Pipeline
            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
          </Link>
          <button
            type="button"
            onClick={() => setDealModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Deal
          </button>
        </div>
      </div>

      {/* Quarterly Quota Attainment Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 p-5 text-white shadow-md">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <Target className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-indigo-100">
                Quarterly Quota Attainment
              </div>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight">
                  {formatCurrency(kpis?.wonRevenue ?? 0)}
                </span>
                <span className="text-sm text-indigo-100">
                  of {formatCurrency(kpis?.quarterlyQuota ?? 520000)} target
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-2xl font-extrabold">
                {kpis?.quotaAttainment ?? 0}%
              </div>
              <div className="text-[11px] text-indigo-100">
                +{formatCurrency(kpis?.weightedForecast ?? 0, true)} weighted
              </div>
            </div>
            <Link
              href="/settings"
              className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/25"
            >
              Adjust
            </Link>
          </div>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-white transition-all duration-700"
            style={{ width: `${Math.min(100, kpis?.quotaAttainment ?? 0)}%` }}
          />
        </div>
      </div>

      {/* 5-card KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Open Pipeline
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <DollarSign className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 text-xl font-bold tracking-tight text-slate-900">
            {formatCurrency(kpis?.openPipelineValue ?? 0, true)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {kpis?.openDealsCount ?? 0} active opportunities
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Weighted Forecast
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 text-xl font-bold tracking-tight text-slate-900">
            {formatCurrency(kpis?.weightedForecast ?? 0, true)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Stage-probability weighted
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Closed Won
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Trophy className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 text-xl font-bold tracking-tight text-slate-900">
            {formatCurrency(kpis?.wonRevenue ?? 0, true)}
          </div>
          <div className="mt-1 text-[11px] text-emerald-600 font-medium">
            {kpis?.wonCount ?? 0} won · {kpis?.winRate ?? 0}% win rate
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Avg Deal Size
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Flame className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 text-xl font-bold tracking-tight text-slate-900">
            {formatCurrency(kpis?.avgDealSize ?? 0, true)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {kpis?.companiesCount ?? 0} accounts · {kpis?.contactsCount ?? 0} contacts
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Open Tasks
            </span>
            <div
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-lg",
                (kpis?.overdueTasksCount ?? 0) > 0
                  ? "bg-rose-50 text-rose-600"
                  : "bg-amber-50 text-amber-600"
              )}
            >
              <CheckSquare className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 text-xl font-bold tracking-tight text-slate-900">
            {kpis?.openTasksCount ?? 0}
          </div>
          <div className="mt-1 text-[11px]">
            {(kpis?.overdueTasksCount ?? 0) > 0 ? (
              <Link href="/tasks" className="font-semibold text-rose-600 hover:underline">
                {kpis?.overdueTasksCount} overdue — review →
              </Link>
            ) : (
              <span className="font-medium text-emerald-600">All caught up</span>
            )}
          </div>
        </div>
      </div>

      {/* Needs Follow-Up Alert Strip */}
      {data?.needsFollowUpDeals && data.needsFollowUpDeals.length > 0 && (
        <section className="rounded-2xl border border-amber-200/90 bg-amber-50/70 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {data.kpis.needsFollowUpCount ?? data.needsFollowUpDeals.length} active deal
                  {(data.kpis.needsFollowUpCount ?? data.needsFollowUpDeals.length) === 1 ? "" : "s"} need a follow-up
                </h2>
                <p className="text-[11px] text-slate-600">
                  No activity for 7+ days or no follow-up task scheduled yet — don&apos;t let them go cold.
                </p>
              </div>
            </div>
            <Link
              href="/tasks"
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              View all reminders →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
            {data.needsFollowUpDeals.slice(0, 3).map((deal) => {
              const days = deal.daysSinceActivity ?? 0;
              const noTask = (deal.openTaskCount ?? 0) === 0;
              return (
                <div
                  key={deal.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-amber-200/70 bg-white px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/pipeline?deal=${deal.id}`}
                      className="block truncate text-xs font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {deal.title}
                    </Link>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px]">
                      <span className="font-semibold text-amber-700">
                        {days >= 7 ? `${days}d quiet` : noTask ? "No open task" : `${days}d ago`}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500">Owner: {deal.owner.split(" ")[0]}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFollowUpDeal(deal)}
                    className="shrink-0 rounded-lg bg-amber-100 px-2.5 py-1.5 text-[10px] font-semibold text-amber-900 transition-colors hover:bg-amber-200"
                  >
                    + Follow-up
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Revenue Trend (Last 6 Months)
              </h2>
              <p className="text-xs text-slate-500">
                Hover over any month to inspect closed-won revenue vs. forecast
              </p>
            </div>
            <Link
              href="/analytics"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Full report →
            </Link>
          </div>
          <RevenueTrendChart data={data?.monthlyTrend ?? []} height={210} />
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Pipeline by Stage
              </h2>
              <p className="text-xs text-slate-500">
                Value and deal volume per stage
              </p>
            </div>
            <Link
              href="/pipeline"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Board →
            </Link>
          </div>
          <div className="space-y-3">
            {data?.stageBreakdown.map((item) => {
              const pct = Math.max(
                (item.value / maxStageValue) * 100,
                item.value > 0 ? 4 : 0
              );
              return (
                <div key={item.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-semibold text-slate-800">
                        {item.label}
                      </span>
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                        {item.count}
                      </span>
                    </div>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(item.value, true)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Team Leaderboard + Closing Soon + Tasks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Leaderboard */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Team Leaderboard
              </h2>
              <p className="text-xs text-slate-500">Quota attainment by rep</p>
            </div>
          </div>
          <div className="space-y-4">
            {data?.leaderboard.map((rep, idx) => (
              <div key={rep.owner} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-4 text-xs font-bold text-slate-400">
                      #{idx + 1}
                    </span>
                    <div
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold",
                        avatarColor(rep.owner)
                      )}
                    >
                      {getInitials(rep.owner)}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        {rep.owner}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {rep.wonCount} won · {formatCurrency(rep.openPipeline, true)} open
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-slate-900">
                      {formatCurrency(rep.wonRevenue, true)}
                    </div>
                    <div className="text-[10px] font-semibold text-emerald-600">
                      {rep.attainment}% quota
                    </div>
                  </div>
                </div>
                <div className="ml-6 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                    style={{ width: `${Math.min(100, rep.attainment)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Closing Soon */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Closing Soon
              </h2>
              <p className="text-xs text-slate-500">Next 16 days close dates</p>
            </div>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="space-y-2.5">
            {!data || data.closingSoonDeals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
                No deals closing in the next 2 weeks.
              </div>
            ) : (
              data.closingSoonDeals.map((deal) => (
                <Link
                  key={deal.id}
                  href={`/pipeline?deal=${deal.id}`}
                  className="block rounded-xl border border-slate-200/70 bg-slate-50/60 p-3 transition-all hover:border-indigo-300 hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-900">
                      {deal.title}
                    </span>
                    <span className="shrink-0 text-xs font-bold text-slate-900">
                      {formatCurrency(deal.value, true)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <StageBadge stage={deal.stage} />
                    <span className="text-[11px] font-medium text-amber-600">
                      {formatShortDate(deal.expectedCloseDate)}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        {/* Upcoming tasks */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Tasks
              </h2>
              <p className="text-xs text-slate-500">Highest priority next</p>
            </div>
            <Link
              href="/tasks"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              All →
            </Link>
          </div>
          <div className="space-y-2">
            {!data || data.upcomingTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
                All caught up!
              </div>
            ) : (
              data.upcomingTasks.slice(0, 4).map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  compact
                />
              ))
            )}
          </div>
        </section>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Top Open Deals */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Top Open Deals
              </h2>
              <p className="text-xs text-slate-500">
                Largest active opportunities in the pipeline
              </p>
            </div>
            <Link
              href="/pipeline"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Manage →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-2.5">Deal</th>
                  <th className="px-4 py-2.5">Stage</th>
                  <th className="px-4 py-2.5">Priority</th>
                  <th className="px-4 py-2.5">Close</th>
                  <th className="px-5 py-2.5 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.topDeals.map((deal) => (
                  <tr
                    key={deal.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-3">
                      <Link
                        href={`/pipeline?deal=${deal.id}`}
                        className="font-medium text-slate-900 hover:text-indigo-600"
                      >
                        {deal.title}
                      </Link>
                      <div className="text-xs text-slate-500">
                        {deal.company?.name ?? "No company"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StageBadge stage={deal.stage} />
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={deal.priority} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatShortDate(deal.expectedCloseDate)}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">
                      {formatCurrency(deal.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Activity
              </h2>
              <p className="text-xs text-slate-500">Live sales stream</p>
            </div>
            <Link
              href="/activities"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Full feed →
            </Link>
          </div>
          <ActivityTimeline
            activities={data?.recentActivities.slice(0, 6) ?? []}
            onRefresh={load}
            showComposer={false}
            showEntityLinks
          />
        </section>
      </div>

      <DealModal
        open={dealModalOpen}
        onClose={() => setDealModalOpen(false)}
        onSaved={load}
      />
      <TaskModal
        open={Boolean(followUpDeal)}
        onClose={() => setFollowUpDeal(null)}
        defaultDealId={followUpDeal?.id}
        defaultCompanyId={followUpDeal?.companyId ?? undefined}
        defaultContactId={followUpDeal?.contactId ?? undefined}
        onSaved={() => {
          setFollowUpDeal(null);
          load();
        }}
      />
    </div>
  );
}
