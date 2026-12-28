"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Search, Loader2, Activity } from "lucide-react";
import { ACTIVITY_TYPES, SALES_OWNERS } from "@/lib/constants";
import type { ActivitySummary } from "@/lib/types";
import { ActivityTimeline } from "@/components/activity-timeline";

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<ActivitySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState("");
  const [author, setAuthor] = useState("");
  const [search, setSearch] = useState("");
  const [deals, setDeals] = useState<Array<{ id: string; title: string }>>([]);
  const [selectedDealId, setSelectedDealId] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (author) params.set("author", author);
    if (search.trim()) params.set("search", search.trim());
    try {
      const res = await fetch(`/api/activities?${params.toString()}`);
      if (res.ok) setActivities(await res.json());
    } finally {
      setLoading(false);
    }
  }, [type, author, search]);

  useEffect(() => {
    fetch("/api/deals")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => setDeals(rows))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = window.setTimeout(load, 140);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Global Activity Feed
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Every call, email, meeting, note, task completion, and stage change in one stream.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes, emails, deals, companies..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All types</option>
          {ACTIVITY_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <select
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All team members</option>
          {SALES_OWNERS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      {/* Stream card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Activity className="h-4 w-4 text-indigo-500" />
            Quick Log — optionally attach to a deal:
          </div>
          <select
            value={selectedDealId}
            onChange={(e) => setSelectedDealId(e.target.value)}
            className="max-w-xs rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Workspace-wide (no deal)</option>
            {deals.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <ActivityTimeline
            activities={activities}
            dealId={selectedDealId || null}
            onRefresh={load}
            showEntityLinks
          />
        )}
      </section>
    </div>
  );
}
