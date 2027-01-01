"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Plus,
  Loader2,
  Clock,
  AlertTriangle,
  CheckSquare,
  BarChart3,
  Kanban,
  Users,
  CheckCircle2,
} from "lucide-react";
import { avatarColor, cn, formatCurrency, formatShortDate, getInitials } from "@/lib/utils";
import type { DashboardData, DealSummary, TaskSummary } from "@/lib/types";
import { PriorityBadge, StageBadge } from "@/components/ui/badge";
import { TaskItem } from "@/components/task-item";
import { ActivityTimeline } from "@/components/activity-timeline";
import {
  DotMatrixTrend,
  HeroPillBars,
  RingGauge,
  SegmentedMeter,
} from "@/components/dashboard/bento-visuals";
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
      <div className="flex h-[70vh] items-center justify-center text-emerald-500">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    );
  }

  const kpis = data?.kpis;
  const maxStageValue = Math.max(
    ...(data?.stageBreakdown.map((s) => s.value) ?? [1]),
    1
  );
  const sparkValues = (data?.stageBreakdown ?? []).map((s) =>
    Math.max(15, Math.round((s.value / maxStageValue) * 100))
  );

  return (
    <div className="min-h-full bg-[#f1f5f3] dark:bg-[#08100d]">
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {/* Sleek Top Navigation Bar (inspired by dark emerald pill strip in reference) */}
        <div className="flex flex-col gap-3 rounded-[24px] bg-gradient-to-r from-[#0e1a16] via-[#10221c] to-[#0b3326] px-5 py-3.5 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            <div>
              <h1 className="text-base font-bold tracking-tight">
                Revenue Overview
              </h1>
              <p className="text-[11px] text-emerald-100/70">
                Live Supabase pipeline · {kpis?.openDealsCount ?? 0} active deals ·{" "}
                {kpis?.companiesCount ?? 0} accounts
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { href: "/pipeline", label: "Pipeline", icon: Kanban },
              { href: "/contacts", label: "Contacts", icon: Users },
              { href: "/analytics", label: "Analytics", icon: BarChart3 },
              { href: "/tasks", label: "Tasks", icon: CheckSquare },
            ].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => setDealModalOpen(true)}
              className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-400"
            >
              <Plus className="h-3.5 w-3.5" />
              New Deal
            </button>
          </div>
        </div>

        {/* Hero Bento Grid (directly styled after reference screenshot) */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left column: Ring Gauge Card + Emerald Gradient Hero Card */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {/* Circular Ring Gauge Card — Win Rate */}
            <Link
              href="/analytics"
              className="group flex items-center justify-between gap-4 rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.05)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_36px_rgba(16,185,129,0.12)]"
            >
              <div className="flex h-28 flex-col justify-between">
                <div className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
                  Win Rate
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-600" />
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {kpis?.wonCount ?? 0}
                  </span>
                  <span className="text-sm font-medium text-slate-400">
                    won / {(kpis?.wonCount ?? 0) + (kpis?.lostCount ?? 0)}
                  </span>
                </div>
              </div>
              <RingGauge percentage={kpis?.winRate ?? 0} size={112} strokeWidth={9} />
            </Link>

            {/* Emerald Gradient Hero Card — Open Pipeline with white pill bars */}
            <Link
              href="/pipeline"
              className="group relative flex flex-1 flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#059669] via-[#10b981] to-[#86efac] p-6 text-white shadow-[0_14px_40px_rgba(16,185,129,0.28)] transition-all hover:-translate-y-0.5"
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-sm font-medium text-white/90">
                  Open Pipeline
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-colors group-hover:bg-white/25">
                  <ArrowUpRight className="h-4 w-4 text-white" />
                </span>
              </div>

              <div className="relative z-10 my-5">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-4xl font-bold tracking-tight tabular-nums">
                    {formatCurrency(kpis?.openPipelineValue ?? 0)}
                  </span>
                  <span className="text-sm font-medium text-white/75">
                    INR
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-white/85">
                  {kpis?.openDealsCount ?? 0} Active Deals · Weighted{" "}
                  {formatCurrency(kpis?.weightedForecast ?? 0, true)}
                </p>
              </div>

              <div className="relative z-10">
                <HeroPillBars values={sparkValues} />
              </div>
            </Link>
          </div>

          {/* Right column: Segmented Quota Card + Top Mini Cards + Dotted Matrix Trend Card */}
          <div className="flex flex-col gap-4 lg:col-span-8">
            {/* Top row inside right column */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              {/* Segmented Performance Card — Quarterly Quota */}
              <Link
                href="/analytics"
                className="group flex flex-col justify-between rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.05)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_36px_rgba(16,185,129,0.12)] sm:col-span-8"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-500">
                      Quarterly Revenue Performance
                    </div>
                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
                        {formatCurrency(kpis?.wonRevenue ?? 0)}
                      </span>
                      <span className="text-base font-medium text-slate-400">
                        Won · {kpis?.quotaAttainment ?? 0}%
                      </span>
                    </div>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-600">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-6">
                  <SegmentedMeter
                    percentage={kpis?.quotaAttainment ?? 0}
                    totalBars={26}
                    targetLabel={formatCurrency(kpis?.quarterlyQuota ?? 520000, true)}
                  />
                </div>
              </Link>

              {/* Stacked Mini Cards — Avg Deal & Open Tasks */}
              <div className="flex flex-col gap-4 sm:col-span-4">
                <Link
                  href="/pipeline"
                  className="group flex flex-1 flex-col justify-between rounded-[28px] border border-white/80 bg-white p-5 shadow-[0_6px_28px_rgba(15,23,42,0.05)] transition-all hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Avg Deal Size
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-emerald-600" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                      {formatCurrency(kpis?.avgDealSize ?? 0, true)}
                    </span>
                    <span className="text-xs font-medium text-slate-400">
                      / deal
                    </span>
                  </div>
                </Link>

                <Link
                  href="/tasks"
                  className="group flex flex-1 flex-col justify-between rounded-[28px] border border-white/80 bg-white p-5 shadow-[0_6px_28px_rgba(15,23,42,0.05)] transition-all hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Open Tasks
                    </span>
                    {(kpis?.overdueTasksCount ?? 0) > 0 ? (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                        {kpis?.overdueTasksCount} overdue
                      </span>
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                      {kpis?.openTasksCount ?? 0}
                    </span>
                    <span className="text-xs font-medium text-slate-400">
                      Live
                    </span>
                  </div>
                </Link>
              </div>
            </div>

            {/* Bottom row inside right column: Emerald Dotted Matrix Card */}
            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0f766e] via-[#10b981] to-[#6ee7b7] p-6 text-white shadow-[0_14px_38px_rgba(16,185,129,0.22)]">
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-white/85">
                    6-Month Revenue Pulse
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-bold tracking-tight tabular-nums">
                      {formatCurrency(kpis?.weightedForecast ?? 0)}
                    </span>
                    <span className="text-xs font-medium text-white/75">
                      weighted forecast
                    </span>
                  </div>
                </div>
                <Link
                  href="/analytics"
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/25"
                >
                  Full Report
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-2">
                <DotMatrixTrend data={data?.monthlyTrend ?? []} />
              </div>
            </div>
          </div>
        </div>

        {/* Needs Follow-Up Alert Strip */}
        {data?.needsFollowUpDeals && data.needsFollowUpDeals.length > 0 && (
          <section className="rounded-[24px] border border-amber-200/90 bg-amber-50/80 p-4 shadow-[0_2px_12px_rgba(245,158,11,0.08)]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {data.kpis.needsFollowUpCount ?? data.needsFollowUpDeals.length} active deal
                    {(data.kpis.needsFollowUpCount ?? data.needsFollowUpDeals.length) === 1 ? "" : "s"} need a follow-up
                  </h2>
                  <p className="text-[11px] text-slate-600">
                    Quiet for 7+ days or missing a scheduled task.
                  </p>
                </div>
              </div>
              <Link
                href="/tasks"
                className="text-xs font-semibold text-amber-800 hover:underline"
              >
                All reminders →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
              {data.needsFollowUpDeals.slice(0, 3).map((deal) => {
                const days = deal.daysSinceActivity ?? 0;
                const noTask = (deal.openTaskCount ?? 0) === 0;
                return (
                  <div
                    key={deal.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200/70 bg-white px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/pipeline?deal=${deal.id}`}
                        className="block truncate text-xs font-semibold text-slate-900 hover:text-emerald-600"
                      >
                        {deal.title}
                      </Link>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px]">
                        <span className="font-semibold text-amber-700">
                          {days >= 7 ? `${days}d quiet` : noTask ? "No open task" : `${days}d ago`}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500">{deal.owner.split(" ")[0]}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFollowUpDeal(deal)}
                      className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold text-amber-900 hover:bg-amber-200"
                    >
                      + Follow-up
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Numbered Pill Lists Row (inspired by "01 Court..." cards in reference) */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Team Leaderboard */}
          <section className="rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.05)] lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Team Leaderboard
                </h2>
                <p className="text-xs text-slate-500">Quota attainment by rep</p>
              </div>
              <Link
                href="/analytics"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="space-y-3.5">
              {data?.leaderboard.map((rep, idx) => (
                <div key={rep.owner} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-500 tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                          avatarColor(rep.owner)
                        )}
                      >
                        {getInitials(rep.owner)}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-900">
                          {rep.owner}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {rep.wonCount} won · {formatCurrency(rep.openPipeline, true)} open
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-xs font-bold text-slate-900 tabular-nums">
                        {formatCurrency(rep.wonRevenue, true)}
                      </div>
                      <div className="text-[10px] font-semibold text-emerald-600">
                        {rep.attainment}%
                      </div>
                    </div>
                  </div>
                  <div className="ml-8 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400"
                      style={{ width: `${Math.min(100, rep.attainment)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Closing Soon */}
          <section className="rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.05)] lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Closing Soon
                </h2>
                <p className="text-xs text-slate-500">Next 16 days close dates</p>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-amber-500">
                <Clock className="h-4 w-4" />
              </span>
            </div>
            <div className="space-y-2.5">
              {!data || data.closingSoonDeals.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
                  No deals closing in the next 2 weeks.
                </div>
              ) : (
                data.closingSoonDeals.map((deal, idx) => (
                  <Link
                    key={deal.id}
                    href={`/pipeline?deal=${deal.id}`}
                    className="group flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 transition-all hover:border-emerald-200 hover:bg-white"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-slate-500 shadow-xs tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-slate-900 group-hover:text-emerald-700">
                          {deal.title}
                        </span>
                        <span className="shrink-0 text-xs font-bold text-slate-900 tabular-nums">
                          {formatCurrency(deal.value, true)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <StageBadge stage={deal.stage} />
                        <span className="text-[11px] font-medium text-amber-600">
                          {formatShortDate(deal.expectedCloseDate)}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>

          {/* Upcoming Tasks (with Red / Yellow / Green priorities!) */}
          <section className="rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.05)] lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Upcoming Tasks
                </h2>
                <p className="text-xs text-slate-500">Color-coded by priority</p>
              </div>
              <Link
                href="/tasks"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="space-y-2">
              {!data || data.upcomingTasks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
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

        {/* Bottom row: Numbered Top Open Deals + Pipeline Stage Breakdown + Recent Activity */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <section className="overflow-hidden rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.05)] lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Top Open Deals
                </h2>
                <p className="text-xs text-slate-500">
                  Largest active opportunities in the pipeline
                </p>
              </div>
              <Link
                href="/pipeline"
                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
              >
                Manage
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-2">
              {data?.topDeals.map((deal, idx) => (
                <Link
                  key={deal.id}
                  href={`/pipeline?deal=${deal.id}`}
                  className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 transition-all hover:border-emerald-200 hover:bg-white"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-slate-500 shadow-xs tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
                        {deal.title}
                      </div>
                      <div className="text-xs text-slate-400">
                        {deal.company?.name ?? "No company"} · Close{" "}
                        {formatShortDate(deal.expectedCloseDate)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StageBadge stage={deal.stage} />
                    <PriorityBadge priority={deal.priority} />
                    <span className="min-w-[78px] text-right text-sm font-bold text-slate-900 tabular-nums">
                      {formatCurrency(deal.value)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.05)] lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Recent Activity
                </h2>
                <p className="text-xs text-slate-500">Live sales stream</p>
              </div>
              <Link
                href="/activities"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <ActivityTimeline
              activities={data?.recentActivities.slice(0, 5) ?? []}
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
    </div>
  );
}
