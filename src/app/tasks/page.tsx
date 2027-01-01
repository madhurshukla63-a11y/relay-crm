"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Loader2,
  CheckSquare,
  List,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
  addDays,
} from "date-fns";
import { PRIORITIES, SALES_OWNERS, TASK_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { TaskSummary } from "@/lib/types";
import { TaskItem } from "@/components/task-item";
import { TaskModal } from "@/components/modals/task-modal";
import { useToast } from "@/components/ui/toast";

const VIEW_TABS = [
  { id: "open", label: "All Open" },
  { id: "overdue", label: "Overdue" },
  { id: "today", label: "Due Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
] as const;

export default function TasksPage() {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<TaskSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"list" | "calendar">("list");
  const [view, setView] = useState<string>("open");
  const [type, setType] = useState("");
  const [priority, setPriority] = useState("");
  const [owner, setOwner] = useState("");
  const [search, setSearch] = useState("");
  const [quickTitle, setQuickTitle] = useState("");
  const [addingQuick, setAddingQuick] = useState(false);
  const [monthRef, setMonthRef] = useState<Date>(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TaskSummary | null>(null);

  const loadTasks = useCallback(async () => {
    const params = new URLSearchParams({ view: mode === "calendar" ? "all" : view });
    if (type) params.set("type", type);
    if (priority) params.set("priority", priority);
    if (owner) params.set("owner", owner);
    if (search.trim()) params.set("search", search.trim());
    try {
      const res = await fetch(`/api/tasks?${params.toString()}`);
      if (res.ok) setTasks(await res.json());
    } finally {
      setLoading(false);
    }
  }, [view, mode, type, priority, owner, search]);

  useEffect(() => {
    const t = window.setTimeout(loadTasks, 120);
    return () => window.clearTimeout(t);
  }, [loadTasks]);

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    setAddingQuick(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: quickTitle.trim(),
          type: "FOLLOW_UP",
          priority: "MEDIUM",
          dueDate: new Date().toISOString().slice(0, 10),
        }),
      });
      if (res.ok) {
        setQuickTitle("");
        toast("Quick task added for today");
        loadTasks();
      }
    } finally {
      setAddingQuick(false);
    }
  };

  const handleToggle = async (task: TaskSummary) => {
    const nextStatus = task.status === "COMPLETED" ? "OPEN" : "COMPLETED";
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast(
        nextStatus === "COMPLETED"
          ? "Task completed & logged to timeline"
          : "Task reopened"
      );
      loadTasks();
    } else {
      toast("Failed to update task", "error");
    }
  };

  const handleSnooze = async (task: TaskSummary, days: number) => {
    const nextDate = addDays(new Date(), days);
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dueDate: format(nextDate, "yyyy-MM-dd") }),
    });
    if (res.ok) {
      toast(`Follow-up snoozed to ${format(nextDate, "MMM d")}`);
      loadTasks();
    } else {
      toast("Failed to reschedule task", "error");
    }
  };

  const handleDelete = async (task: TaskSummary) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    const res = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Task deleted");
      loadTasks();
    }
  };

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(monthRef));
    const end = endOfWeek(endOfMonth(monthRef));
    return eachDayOfInterval({ start, end });
  }, [monthRef]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Tasks & Follow-ups
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Completing a linked task automatically logs it to the deal timeline.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setMode("list")}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors",
                mode === "list"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setMode("calendar")}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors",
                mode === "calendar"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Calendar
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Task
          </button>
        </div>
      </div>

      {/* Inline Quick-add */}
      <form
        onSubmit={handleQuickAdd}
        className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <Plus className="ml-2 h-4 w-4 shrink-0 text-indigo-500" />
        <input
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Quick-add a follow-up task due today and press Enter..."
          className="flex-1 bg-transparent py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!quickTitle.trim() || addingQuick}
          className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40"
        >
          {addingQuick ? "Adding..." : "Add Today"}
        </button>
      </form>

      {mode === "list" && (
        <>
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-white p-1.5">
            {VIEW_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  view === tab.id
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks, deals, or companies..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All types</option>
              {TASK_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} priority
                </option>
              ))}
            </select>
            <select
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All team members</option>
              {SALES_OWNERS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            <div className="ml-auto flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                High
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
                Medium
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Low
              </span>
            </div>
          </div>
        </>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : mode === "calendar" ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-base font-bold text-slate-900">
              {format(monthRef, "MMMM yyyy")}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMonthRef(new Date())}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setMonthRef((d) => subMonths(d, 1))}
                className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:bg-slate-50"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMonthRef((d) => addMonths(d, 1))}
                className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:bg-slate-50"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70 text-center text-[11px] font-semibold uppercase text-slate-500">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
            {calendarDays.map((day) => {
              const dayTasks = tasks.filter(
                (t) => t.dueDate && isSameDay(new Date(t.dueDate), day)
              );
              const inMonth = isSameMonth(day, monthRef);
              const today = isToday(day);
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "min-h-[108px] p-2",
                    !inMonth && "bg-slate-50/60 opacity-50"
                  )}
                >
                  <div
                    className={cn(
                      "mb-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                      today
                        ? "bg-indigo-600 text-white"
                        : "text-slate-700"
                    )}
                  >
                    {format(day, "d")}
                  </div>
                  <div className="space-y-1">
                    {dayTasks.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setEditing(t);
                          setModalOpen(true);
                        }}
                        className={cn(
                          "block w-full truncate rounded-md border-l-2 px-1.5 py-1 text-left text-[10px] font-medium transition-colors",
                          t.status === "COMPLETED"
                            ? "border-l-slate-400 bg-slate-100 text-slate-500 line-through"
                            : t.priority === "HIGH"
                            ? "border-l-rose-500 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            : t.priority === "MEDIUM"
                            ? "border-l-yellow-500 bg-yellow-50 text-yellow-800 hover:bg-yellow-100"
                            : "border-l-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        )}
                        title={t.title}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <CheckSquare className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No tasks in this view
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onSnooze={handleSnooze}
              onEdit={(t) => {
                setEditing(t);
                setModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editing}
        onSaved={loadTasks}
      />
    </div>
  );
}
