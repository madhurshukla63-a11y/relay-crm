"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Calendar,
  Building2,
  User,
  Loader2,
  GripVertical,
  Download,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { DEAL_STAGES, PRIORITIES, SALES_OWNERS } from "@/lib/constants";
import { cn, formatCurrency, formatShortDate, fullName } from "@/lib/utils";
import type { DealSummary } from "@/lib/types";
import { PriorityBadge, StageBadge } from "@/components/ui/badge";
import { DealModal } from "@/components/modals/deal-modal";
import { DealDrawer } from "@/components/deal-drawer";
import { useToast } from "@/components/ui/toast";

function PipelineContent() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [deals, setDeals] = useState<DealSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"board" | "table">("board");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");
  const [sortBy, setSortBy] = useState<"value" | "close" | "prob" | "recent">("value");

  const [modalOpen, setModalOpen] = useState(false);
  const [defaultStage, setDefaultStage] = useState("LEAD");
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);

  const loadDeals = useCallback(async () => {
    try {
      const res = await fetch("/api/deals");
      if (res.ok) {
        setDeals(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeals();
  }, [loadDeals]);

  const activeDealId = selectedDealId ?? searchParams.get("deal");

  const closeDrawer = () => {
    setSelectedDealId(null);
    if (searchParams.get("deal")) {
      router.replace("/pipeline", { scroll: false });
    }
  };

  const filteredDeals = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = deals.filter((d) => {
      if (priorityFilter && d.priority !== priorityFilter) return false;
      if (ownerFilter && d.owner !== ownerFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.tags?.toLowerCase().includes(q) ||
        d.company?.name.toLowerCase().includes(q) ||
        (d.contact &&
          fullName(d.contact.firstName, d.contact.lastName)
            .toLowerCase()
            .includes(q))
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === "value") return b.value - a.value;
      if (sortBy === "prob") return b.probability - a.probability;
      if (sortBy === "close") {
        const da = a.expectedCloseDate ? new Date(a.expectedCloseDate).getTime() : Infinity;
        const db = b.expectedCloseDate ? new Date(b.expectedCloseDate).getTime() : Infinity;
        return da - db;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [deals, search, priorityFilter, ownerFilter, sortBy]);

  const openDeals = filteredDeals.filter(
    (d) => d.stage !== "WON" && d.stage !== "LOST"
  );
  const totalOpenValue = openDeals.reduce((sum, d) => sum + d.value, 0);
  const weightedValue = openDeals.reduce(
    (sum, d) => sum + (d.value * d.probability) / 100,
    0
  );

  const moveDealToStage = async (dealId: string, newStage: string) => {
    const target = deals.find((d) => d.id === dealId);
    if (!target || target.stage === newStage) return;

    const stageMeta = DEAL_STAGES.find((s) => s.id === newStage);
    // Optimistic update
    setDeals((prev) =>
      prev.map((d) =>
        d.id === dealId
          ? {
              ...d,
              stage: newStage,
              probability: stageMeta?.probability ?? d.probability,
            }
          : d
      )
    );

    const res = await fetch(`/api/deals/${dealId}/stage`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: newStage }),
    });

    if (res.ok) {
      const isClosed = newStage === "WON" || newStage === "LOST";
      toast(
        isClosed
          ? `Moved to ${stageMeta?.label ?? newStage}`
          : `Moved to ${stageMeta?.label ?? newStage} — check that a follow-up task is scheduled!`
      );
      loadDeals();
    } else {
      toast("Could not move deal", "error");
      loadDeals();
    }
  };

  const handleDrop = (stageId: string) => {
    setDragOverStage(null);
    if (draggedId) {
      moveDealToStage(draggedId, stageId);
      setDraggedId(null);
    }
  };

  return (
    <div className="flex h-full min-h-[calc(100vh-3.5rem)] flex-col lg:min-h-screen">
      {/* Header */}
      <div className="border-b border-slate-200/80 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Sales Pipeline
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-800">
                {formatCurrency(totalOpenValue)}
              </span>{" "}
              open across {openDeals.length} deals ·{" "}
              <span className="font-semibold text-indigo-600">
                {formatCurrency(weightedValue)}
              </span>{" "}
              weighted forecast
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setView("board")}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                  view === "board"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Board
              </button>
              <button
                type="button"
                onClick={() => setView("table")}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                  view === "table"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>
            <a
              href="/api/export?entity=deals"
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </a>
            <button
              type="button"
              onClick={() => {
                setDefaultStage("LEAD");
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              New Deal
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter deals, companies, contacts..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} priority
              </option>
            ))}
          </select>
          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All owners</option>
            {SALES_OWNERS.map((owner) => (
              <option key={owner} value={owner}>
                {owner}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="value">Sort: Value (High → Low)</option>
            <option value="close">Sort: Closing Soon</option>
            <option value="prob">Sort: Win Probability</option>
            <option value="recent">Sort: Recently Updated</option>
          </select>
          {(search || priorityFilter || ownerFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPriorityFilter("");
                setOwnerFilter("");
              }}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-1 items-center justify-center py-24 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : view === "board" ? (
        <div className="flex-1 overflow-x-auto px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex min-w-max items-start gap-4 pb-4">
            {DEAL_STAGES.map((stage) => {
              const stageDeals = filteredDeals.filter(
                (d) => d.stage === stage.id
              );
              const stageTotal = stageDeals.reduce((s, d) => s + d.value, 0);
              const isDropTarget = dragOverStage === stage.id;

              return (
                <div
                  key={stage.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverStage !== stage.id) setDragOverStage(stage.id);
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setDragOverStage(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDrop(stage.id);
                  }}
                  className={cn(
                    "flex w-[292px] shrink-0 flex-col rounded-2xl border border-t-[3px] border-slate-200/80 bg-slate-100/70 transition-all",
                    stage.headerBorder,
                    isDropTarget && "border-indigo-400 bg-indigo-50/60 ring-2 ring-indigo-300/60"
                  )}
                >
                  {/* Column header */}
                  <div className="flex items-start justify-between px-3.5 py-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-semibold text-slate-900">
                          {stage.label}
                        </h2>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 shadow-xs">
                          {stageDeals.length}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-slate-500">
                        {formatCurrency(stageTotal)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDefaultStage(stage.id);
                        setModalOpen(true);
                      }}
                      className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white hover:text-indigo-600"
                      title={`Add deal to ${stage.label}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Cards */}
                  <div className="flex min-h-[140px] flex-1 flex-col gap-2.5 px-2.5 pb-3">
                    {stageDeals.map((deal) => (
                      <div
                        key={deal.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedId(deal.id);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", deal.id);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverStage(null);
                        }}
                        onClick={() => setSelectedDealId(deal.id)}
                        className={cn(
                          "group cursor-pointer rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:border-indigo-300 hover:shadow-md",
                          draggedId === deal.id && "opacity-40 scale-[0.98]"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold leading-snug text-slate-900 group-hover:text-indigo-700">
                            {deal.title}
                          </h3>
                          <GripVertical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 opacity-0 transition-opacity group-hover:opacity-100" />
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-base font-bold tracking-tight text-slate-900">
                            {formatCurrency(deal.value)}
                          </span>
                          <PriorityBadge priority={deal.priority} />
                        </div>

                        {deal.tags && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {deal.tags
                              .split(",")
                              .map((t) => t.trim())
                              .filter(Boolean)
                              .slice(0, 3)
                              .map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500"
                                >
                                  #{tag}
                                </span>
                              ))}
                          </div>
                        )}

                        {deal.nextStep && (
                          <div className="mt-2 flex items-start gap-1 rounded-md bg-indigo-50/70 px-2 py-1 text-[10px] leading-snug text-indigo-700">
                            <ArrowRight className="mt-0.5 h-3 w-3 shrink-0" />
                            <span className="line-clamp-1">{deal.nextStep}</span>
                          </div>
                        )}

                        {deal.stage !== "WON" &&
                          deal.stage !== "LOST" &&
                          ((deal.daysSinceActivity ?? 0) >= 7 ||
                            deal.openTaskCount === 0) && (
                            <div className="mt-2 inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              <AlertTriangle className="h-3 w-3 shrink-0 text-amber-600" />
                              {(deal.daysSinceActivity ?? 0) >= 7
                                ? `${deal.daysSinceActivity}d quiet — follow up`
                                : "No follow-up task"}
                            </div>
                          )}

                        <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                          {deal.company && (
                            <div className="flex items-center gap-1.5 truncate">
                              <Building2 className="h-3 w-3 shrink-0 text-slate-400" />
                              <span className="truncate">{deal.company.name}</span>
                            </div>
                          )}
                          {deal.contact && (
                            <div className="flex items-center gap-1.5 truncate">
                              <User className="h-3 w-3 shrink-0 text-slate-400" />
                              <span className="truncate">
                                {fullName(
                                  deal.contact.firstName,
                                  deal.contact.lastName
                                )}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center justify-between pt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-slate-400" />
                              {formatShortDate(deal.expectedCloseDate)}
                            </span>
                            <span className="font-medium text-slate-400">
                              {deal.probability}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}

                    {stageDeals.length === 0 && (
                      <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/70 py-8 text-xs text-slate-400">
                        Drop deal here
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Deal</th>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3">Close Date</th>
                    <th className="px-5 py-3 text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDeals.map((deal) => (
                    <tr
                      key={deal.id}
                      onClick={() => setSelectedDealId(deal.id)}
                      className="cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {deal.title}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {deal.company?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <StageBadge stage={deal.stage} />
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={deal.priority} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {deal.owner}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatShortDate(deal.expectedCloseDate)}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-slate-900">
                        {formatCurrency(deal.value)}
                      </td>
                    </tr>
                  ))}
                  {filteredDeals.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-slate-500"
                      >
                        No deals match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <DealModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultStage={defaultStage}
        onSaved={loadDeals}
      />

      <DealDrawer
        dealId={activeDealId}
        onClose={closeDrawer}
        onUpdated={loadDeals}
      />
    </div>
  );
}

export default function PipelinePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[70vh] items-center justify-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      }
    >
      <PipelineContent />
    </Suspense>
  );
}
