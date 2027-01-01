"use client";

import React from "react";
import Link from "next/link";
import {
  Check,
  CalendarClock,
  Pencil,
  Trash2,
  Building2,
  Handshake,
  User,
} from "lucide-react";
import { PRIORITY_MAP } from "@/lib/constants";
import { avatarColor, cn, formatDueDate, fullName, getInitials } from "@/lib/utils";
import { PriorityBadge, TaskTypeBadge } from "@/components/ui/badge";
import type { TaskSummary } from "@/lib/types";

interface TaskItemProps {
  task: TaskSummary;
  onToggle: (task: TaskSummary) => void;
  onSnooze?: (task: TaskSummary, days: number) => void;
  onEdit?: (task: TaskSummary) => void;
  onDelete?: (task: TaskSummary) => void;
  compact?: boolean;
}

export function TaskItem({
  task,
  onToggle,
  onSnooze,
  onEdit,
  onDelete,
  compact = false,
}: TaskItemProps) {
  const completed = task.status === "COMPLETED";
  const due = formatDueDate(task.dueDate);
  const priorityMeta = PRIORITY_MAP[task.priority as keyof typeof PRIORITY_MAP];

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-xl border border-l-4 border-slate-200/80 transition-all hover:border-slate-300",
        completed
          ? "border-l-slate-300 bg-slate-50/60 opacity-75"
          : cn(priorityMeta?.cardBorder ?? "border-l-slate-300", priorityMeta?.cardBg ?? "bg-white"),
        compact ? "p-3" : "p-3.5"
      )}
    >
      <button
        type="button"
        onClick={() => onToggle(task)}
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
          completed
            ? "border-emerald-500 bg-emerald-500 text-white"
            : "border-slate-300 bg-white hover:border-indigo-500"
        )}
        aria-label={completed ? "Mark incomplete" : "Mark complete"}
      >
        {completed && <Check className="h-3.5 w-3.5" strokeWidth={2.75} />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "text-sm font-medium text-slate-900",
              completed && "line-through text-slate-500"
            )}
          >
            {task.title}
          </span>
          <TaskTypeBadge type={task.type} />
          <PriorityBadge priority={task.priority} />
        </div>

        {!compact && task.description && (
          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
            {task.description}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
          {task.dueDate && (
            <span
              className={cn(
                "inline-flex items-center gap-1 font-medium",
                !completed && due.isOverdue && "text-rose-600",
                !completed && due.isDueToday && "text-amber-600"
              )}
            >
              <CalendarClock className="h-3 w-3" />
              {due.isOverdue && !completed ? `Overdue · ${due.label}` : due.label}
            </span>
          )}
          {task.deal && (
            <Link
              href={`/pipeline?deal=${task.deal.id}`}
              className="inline-flex items-center gap-1 hover:text-indigo-600"
            >
              <Handshake className="h-3 w-3" />
              <span className="max-w-[180px] truncate">{task.deal.title}</span>
            </Link>
          )}
          {!compact && task.company && (
            <Link
              href={`/companies/${task.company.id}`}
              className="inline-flex items-center gap-1 hover:text-indigo-600"
            >
              <Building2 className="h-3 w-3" />
              <span>{task.company.name}</span>
            </Link>
          )}
          {!compact && task.contact && (
            <Link
              href={`/contacts/${task.contact.id}`}
              className="inline-flex items-center gap-1 hover:text-indigo-600"
            >
              <User className="h-3 w-3" />
              <span>{fullName(task.contact.firstName, task.contact.lastName)}</span>
            </Link>
          )}
          <span
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
            title={`Responsible owner: ${task.owner}`}
          >
            <span
              className={cn(
                "flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] font-bold",
                avatarColor(task.owner)
              )}
            >
              {getInitials(task.owner)}
            </span>
            {compact ? task.owner.split(" ")[0] : task.owner}
          </span>
        </div>

        {!completed && onSnooze && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-medium text-slate-400">Snooze:</span>
            {[
              { label: "Tomorrow", days: 1 },
              { label: "+3 days", days: 3 },
              { label: "Next week", days: 7 },
            ].map((opt) => (
              <button
                key={opt.days}
                type="button"
                onClick={() => onSnooze(task, opt.days)}
                className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              title="Edit task"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              title="Delete task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
