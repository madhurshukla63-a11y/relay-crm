"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Phone,
  Mail,
  Calendar,
  ArrowRightLeft,
  Sparkles,
  CheckCircle2,
  Trash2,
  Send,
  Loader2,
} from "lucide-react";
import { cn, formatRelativeTime, fullName } from "@/lib/utils";
import { LOGGABLE_ACTIVITY_TYPES } from "@/lib/constants";
import type { ActivitySummary } from "@/lib/types";
import { useToast } from "@/components/ui/toast";

const ICON_MAP: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; bg: string; text: string }
> = {
  NOTE: { icon: FileText, bg: "bg-amber-50", text: "text-amber-600" },
  CALL: { icon: Phone, bg: "bg-sky-50", text: "text-sky-600" },
  EMAIL: { icon: Mail, bg: "bg-indigo-50", text: "text-indigo-600" },
  MEETING: { icon: Calendar, bg: "bg-violet-50", text: "text-violet-600" },
  STAGE_CHANGE: {
    icon: ArrowRightLeft,
    bg: "bg-blue-50",
    text: "text-blue-600",
  },
  DEAL_CREATED: {
    icon: Sparkles,
    bg: "bg-emerald-50",
    text: "text-emerald-600",
  },
  TASK_COMPLETED: {
    icon: CheckCircle2,
    bg: "bg-teal-50",
    text: "text-teal-600",
  },
};

interface ActivityTimelineProps {
  activities: ActivitySummary[];
  onRefresh: () => void;
  dealId?: string | null;
  contactId?: string | null;
  companyId?: string | null;
  showComposer?: boolean;
  showEntityLinks?: boolean;
}

export function ActivityTimeline({
  activities,
  onRefresh,
  dealId,
  contactId,
  companyId,
  showComposer = true,
  showEntityLinks = false,
}: ActivityTimelineProps) {
  const { toast } = useToast();
  const [type, setType] = useState<string>("NOTE");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          title: title.trim(),
          body: body.trim() || null,
          dealId: dealId ?? null,
          contactId: contactId ?? null,
          companyId: companyId ?? null,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast(err.error ?? "Failed to log activity", "error");
        return;
      }
      setTitle("");
      setBody("");
      toast("Activity logged");
      onRefresh();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/activities/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Activity removed");
      onRefresh();
    } else {
      toast("Failed to remove activity", "error");
    }
  };

  return (
    <div className="space-y-4">
      {showComposer && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
        >
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {LOGGABLE_ACTIVITY_TYPES.map((item) => {
              const Icon = ICON_MAP[item.id].icon;
              const active = type === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setType(item.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Log a ${type.toLowerCase()} summary...`}
            className="mb-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            required
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Optional details, takeaways, or next steps..."
            rows={2}
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <div className="mt-2.5 flex justify-end">
            <button
              type="submit"
              disabled={submitting || !title.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Log {type.charAt(0) + type.slice(1).toLowerCase()}
            </button>
          </div>
        </form>
      )}

      {activities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
          No activity logged yet. Record a note, call, email, or meeting above.
        </div>
      ) : (
        <div className="relative space-y-0">
          {activities.map((activity, idx) => {
            const meta = ICON_MAP[activity.type] ?? ICON_MAP.NOTE;
            const Icon = meta.icon;
            const isLast = idx === activities.length - 1;
            return (
              <div key={activity.id} className="group relative flex gap-3 pb-4">
                {!isLast && (
                  <div className="absolute left-4 top-8 h-[calc(100%-24px)] w-px bg-slate-200" />
                )}
                <div
                  className={cn(
                    "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white",
                    meta.bg,
                    meta.text
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">
                        {activity.title}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                        <span>{activity.author}</span>
                        <span>·</span>
                        <span>{formatRelativeTime(activity.createdAt)}</span>
                        {showEntityLinks && activity.deal && (
                          <>
                            <span>·</span>
                            <Link
                              href={`/pipeline?deal=${activity.deal.id}`}
                              className="font-medium text-indigo-600 hover:underline"
                            >
                              {activity.deal.title}
                            </Link>
                          </>
                        )}
                        {showEntityLinks && !activity.deal && activity.company && (
                          <>
                            <span>·</span>
                            <Link
                              href={`/companies/${activity.company.id}`}
                              className="font-medium text-indigo-600 hover:underline"
                            >
                              {activity.company.name}
                            </Link>
                          </>
                        )}
                        {showEntityLinks &&
                          !activity.deal &&
                          !activity.company &&
                          activity.contact && (
                            <>
                              <span>·</span>
                              <Link
                                href={`/contacts/${activity.contact.id}`}
                                className="font-medium text-indigo-600 hover:underline"
                              >
                                {fullName(
                                  activity.contact.firstName,
                                  activity.contact.lastName
                                )}
                              </Link>
                            </>
                          )}
                      </div>
                    </div>
                    {showComposer && (
                      <button
                        type="button"
                        onClick={() => handleDelete(activity.id)}
                        className="rounded p-1 text-slate-300 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                        title="Delete activity"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  {activity.body && (
                    <p className="mt-1.5 whitespace-pre-wrap rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs leading-relaxed text-slate-600">
                      {activity.body}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
