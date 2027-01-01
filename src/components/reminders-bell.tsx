"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  Clock,
  AlertTriangle,
  CalendarClock,
  BellRing,
  X,
  ArrowRight,
} from "lucide-react";
import { addDays, format } from "date-fns";
import { cn, formatCurrency, fullName } from "@/lib/utils";
import { PriorityBadge } from "@/components/ui/badge";
import type { RemindersData, TaskSummary } from "@/lib/types";
import { useToast } from "@/components/ui/toast";

export function RemindersBell({ compact = false }: { compact?: boolean }) {
  const { toast } = useToast();
  const [data, setData] = useState<RemindersData | null>(null);
  const [open, setOpen] = useState(false);
  const [notifPerm, setNotifPerm] = useState<string>("default");
  const notifiedRef = useRef(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/reminders");
      if (res.ok) {
        const json: RemindersData = await res.json();
        setData(json);
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(load, 0);
    const interval = window.setInterval(load, 60_000);
    if (typeof window !== "undefined" && "Notification" in window) {
      window.setTimeout(() => setNotifPerm(Notification.permission), 0);
    }
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [load]);

  // Show one desktop alert per session if enabled and follow-ups are due
  useEffect(() => {
    if (!data || notifiedRef.current) return;
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    const dueCount = data.counts.overdue + data.counts.dueToday;
    if (dueCount === 0) return;

    const sessionKey = "relay-followup-alert-shown";
    if (window.sessionStorage.getItem(sessionKey)) return;

    notifiedRef.current = true;
    window.sessionStorage.setItem(sessionKey, "1");
    new Notification("Relay CRM — Follow-ups need attention", {
      body: `${data.counts.overdue} overdue · ${data.counts.dueToday} due today · ${data.counts.staleDeals} deals waiting for follow-up`,
    });
  }, [data]);

  const enableDesktopAlerts = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      toast("Desktop notifications are not supported in this browser", "info");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === "granted") {
      toast("Desktop follow-up alerts enabled!");
      new Notification("Relay CRM alerts turned on", {
        body: "We'll alert you here whenever you have overdue or due-today follow-ups.",
      });
    } else {
      toast("Notifications blocked in browser settings", "info");
    }
  };

  const completeTask = async (task: TaskSummary) => {
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "COMPLETED" }),
    });
    if (res.ok) {
      toast("Follow-up completed & logged");
      load();
    }
  };

  const snoozeTask = async (task: TaskSummary, days: number) => {
    const nextDate = format(addDays(new Date(), days), "yyyy-MM-dd");
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dueDate: nextDate }),
    });
    if (res.ok) {
      toast(`Snoozed to ${format(addDays(new Date(), days), "MMM d")}`);
      load();
    }
  };

  const total = data?.counts.total ?? 0;
  const hasOverdue = (data?.counts.overdue ?? 0) > 0;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          load();
        }}
        className={cn(
          "relative flex items-center justify-center rounded-lg transition-colors",
          compact
            ? "p-1.5 text-slate-600 hover:bg-slate-100"
            : "p-1.5 text-emerald-800/80 hover:bg-emerald-900/10 hover:text-emerald-950 dark:text-emerald-100/80 dark:hover:bg-white/15 dark:hover:text-white"
        )}
        title="Follow-up reminders"
        aria-label={`Follow-up reminders (${total})`}
      >
        <Bell
          className={cn(
            "h-4 w-4",
            hasOverdue && (compact ? "text-rose-500" : "text-rose-600 dark:text-rose-300")
          )}
        />
        {total > 0 && (
          <span
            className={cn(
              "absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold leading-none text-white shadow-sm",
              hasOverdue ? "bg-rose-500" : "bg-amber-500"
            )}
          >
            {total > 99 ? "99+" : total}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div
            className={cn(
              "animate-fade-scale-in fixed right-3 top-14 z-50 flex max-h-[82vh] w-[min(92vw,390px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl",
              !compact && "lg:left-64 lg:right-auto lg:top-4 lg:ml-2"
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Follow-up Reminders
                </h3>
                <p className="text-[11px] text-slate-500">
                  {data?.counts.overdue ?? 0} overdue · {data?.counts.dueToday ?? 0} due today ·{" "}
                  {data?.counts.staleDeals ?? 0} deals waiting
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close reminders"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Desktop alert opt-in */}
            {notifPerm !== "granted" && (
              <div className="flex items-center justify-between gap-2 border-b border-indigo-100 bg-indigo-50/70 px-4 py-2 text-[11px]">
                <span className="flex items-center gap-1.5 font-medium text-indigo-800">
                  <BellRing className="h-3.5 w-3.5 shrink-0" />
                  Get desktop alerts so you never miss one
                </span>
                <button
                  type="button"
                  onClick={enableDesktopAlerts}
                  className="shrink-0 rounded-md bg-indigo-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-indigo-700"
                >
                  Enable
                </button>
              </div>
            )}

            {/* Content */}
            <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
              {total === 0 ? (
                <div className="py-10 text-center">
                  <Check className="mx-auto h-7 w-7 text-emerald-500" />
                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    All caught up!
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Every active deal has recent activity and no tasks are overdue.
                  </p>
                </div>
              ) : (
                <>
                  {/* Overdue */}
                  {data && data.overdueTasks.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-600">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Overdue ({data.overdueTasks.length})
                      </div>
                      {data.overdueTasks.map((t) => (
                        <div
                          key={t.id}
                          className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900">
                              {t.title}
                            </span>
                            <PriorityBadge priority={t.priority} />
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {t.contact
                              ? `With ${fullName(t.contact.firstName, t.contact.lastName)}`
                              : t.company?.name ?? "General"}{" "}
                            · <span className="font-medium text-slate-700">Assigned: {t.owner}</span>
                          </div>
                          <div className="mt-2 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => completeTask(t)}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-emerald-700"
                            >
                              <Check className="h-3 w-3" />
                              Done
                            </button>
                            <button
                              type="button"
                              onClick={() => snoozeTask(t, 1)}
                              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Tomorrow
                            </button>
                            <button
                              type="button"
                              onClick={() => snoozeTask(t, 3)}
                              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-700 hover:bg-slate-50"
                            >
                              +3d
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Due Today */}
                  {data && data.dueTodayTasks.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600">
                        <CalendarClock className="h-3.5 w-3.5" />
                        Due Today ({data.dueTodayTasks.length})
                      </div>
                      {data.dueTodayTasks.map((t) => (
                        <div
                          key={t.id}
                          className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900">
                              {t.title}
                            </span>
                            <PriorityBadge priority={t.priority} />
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {t.contact
                              ? `With ${fullName(t.contact.firstName, t.contact.lastName)}`
                              : t.company?.name ?? "General"}{" "}
                            · <span className="font-medium text-slate-700">Assigned: {t.owner}</span>
                          </div>
                          <div className="mt-2 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => completeTask(t)}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-emerald-700"
                            >
                              <Check className="h-3 w-3" />
                              Done
                            </button>
                            <button
                              type="button"
                              onClick={() => snoozeTask(t, 1)}
                              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Tomorrow
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Stale / Unscheduled Deals */}
                  {data && data.staleDeals.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                        <Clock className="h-3.5 w-3.5" />
                        Deals Needing Follow-Up ({data.staleDeals.length})
                      </div>
                      {data.staleDeals.map((d) => (
                        <Link
                          key={d.id}
                          href={`/pipeline?deal=${d.id}`}
                          onClick={() => setOpen(false)}
                          className="block rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 transition-colors hover:border-indigo-300 hover:bg-white"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="truncate text-xs font-semibold text-slate-900">
                              {d.title}
                            </span>
                            <span className="shrink-0 text-xs font-bold text-slate-800">
                              {formatCurrency(d.value, true)}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[11px]">
                            <span className="font-medium text-amber-700">
                              {d.reason}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-slate-500">
                              {d.owner.split(" ")[0]}
                              <ArrowRight className="h-3 w-3" />
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-center">
              <Link
                href="/tasks"
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Open Full Tasks &amp; Follow-Ups →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
