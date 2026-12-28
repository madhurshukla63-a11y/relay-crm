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
import { cn, formatDueDate, fullName } from "@/lib/utils";
import { PriorityBadge, TaskTypeBadge } from "@/components/ui/badge";
import type { TaskSummary } from "@/lib/types";

interface TaskItemProps {
  task: TaskSummary;
  onToggle: (task: TaskSummary) => void;
  onEdit?: (task: TaskSummary) => void;
  onDelete?: (task: TaskSummary) => void;
  compact?: boolean;
}

export function TaskItem({
  task,
  onToggle,
  onEdit,
  onDelete,
  compact = false,
}: TaskItemProps) {
  const completed = task.status === "COMPLETED";
  const due = formatDueDate(task.dueDate);

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white transition-all hover:border-slate-300",
        compact ? "p-3" : "p-3.5",
        completed && "bg-slate-50/60 opacity-75"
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
          {!compact && <PriorityBadge priority={task.priority} />}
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
        </div>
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
