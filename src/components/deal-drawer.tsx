"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  User,
  Calendar,
  Pencil,
  Trash2,
  Plus,
  Loader2,
  TrendingUp,
  Mail,
  ArrowRight,
  Tag,
} from "lucide-react";
import { Drawer } from "@/components/ui/modal";
import { PriorityBadge } from "@/components/ui/badge";
import { ActivityTimeline } from "@/components/activity-timeline";
import { TaskItem } from "@/components/task-item";
import { DealModal } from "@/components/modals/deal-modal";
import { TaskModal } from "@/components/modals/task-modal";
import { EmailComposerModal } from "@/components/modals/email-composer-modal";
import { DEAL_STAGES, LOST_REASONS } from "@/lib/constants";
import { cn, formatCurrency, formatShortDate, fullName } from "@/lib/utils";
import type { ActivitySummary, DealSummary, TaskSummary } from "@/lib/types";
import { useToast } from "@/components/ui/toast";

interface DealDetail extends DealSummary {
  tasks: TaskSummary[];
  activities: ActivitySummary[];
}

interface DealDrawerProps {
  dealId: string | null;
  onClose: () => void;
  onUpdated: () => void;
}

export function DealDrawer({ dealId, onClose, onUpdated }: DealDrawerProps) {
  if (!dealId) return null;
  return (
    <DealDrawerContent
      key={dealId}
      dealId={dealId}
      onClose={onClose}
      onUpdated={onUpdated}
    />
  );
}

function DealDrawerContent({
  dealId,
  onClose,
  onUpdated,
}: {
  dealId: string;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const { toast } = useToast();
  const [deal, setDeal] = useState<DealDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"timeline" | "tasks">("timeline");
  const [editOpen, setEditOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [lostPrompt, setLostPrompt] = useState(false);
  const [lostReason, setLostReason] = useState<string>(LOST_REASONS[0]);

  const loadDeal = useCallback(async () => {
    try {
      const res = await fetch(`/api/deals/${dealId}`);
      if (res.ok) {
        setDeal(await res.json());
      } else {
        setDeal(null);
      }
    } finally {
      setLoading(false);
    }
  }, [dealId]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/deals/${dealId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled) {
          setDeal(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [dealId]);

  const handleStageChange = async (newStage: string, reason?: string) => {
    if (!deal || deal.stage === newStage) return;
    if (newStage === "LOST" && !reason) {
      setLostPrompt(true);
      return;
    }
    const res = await fetch(`/api/deals/${deal.id}/stage`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: newStage, lostReason: reason }),
    });
    if (res.ok) {
      setLostPrompt(false);
      toast(newStage === "WON" ? "Deal marked Closed Won!" : "Deal stage updated");
      await loadDeal();
      onUpdated();
    } else {
      toast("Failed to update stage", "error");
    }
  };

  const handleDeleteDeal = async () => {
    if (!deal) return;
    if (!window.confirm(`Delete "${deal.title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/deals/${deal.id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Deal deleted");
      onUpdated();
      onClose();
    } else {
      toast("Failed to delete deal", "error");
    }
  };

  const handleToggleTask = async (task: TaskSummary) => {
    const nextStatus = task.status === "COMPLETED" ? "OPEN" : "COMPLETED";
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast(nextStatus === "COMPLETED" ? "Task completed" : "Task reopened");
      await loadDeal();
      onUpdated();
    }
  };

  const openTaskCount =
    deal?.tasks.filter((t) => t.status === "OPEN").length ?? 0;

  return (
    <>
      <Drawer
        open={Boolean(dealId)}
        onClose={onClose}
        title={deal?.title ?? "Loading deal..."}
        subtitle={
          deal && (
            <>
              <span className="font-semibold text-slate-900">
                {formatCurrency(deal.value)}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                {deal.probability}% probability
              </span>
              <span>·</span>
              <PriorityBadge priority={deal.priority} />
            </>
          )
        }
        headerActions={
          deal && (
            <>
              <button
                type="button"
                onClick={() => setEmailOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                title="Compose & log email"
              >
                <Mail className="h-3.5 w-3.5" />
                Email
              </button>
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                title="Edit deal"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleDeleteDeal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                title="Delete deal"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )
        }
      >
        {loading && !deal ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : deal ? (
          <div className="space-y-6">
            {/* Stage stepper */}
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Pipeline Stage
              </div>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {DEAL_STAGES.map((stage) => {
                  const active = deal.stage === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => handleStageChange(stage.id)}
                      className={cn(
                        "rounded-lg px-2 py-1.5 text-center text-[11px] font-semibold transition-all",
                        active
                          ? cn(stage.bg, stage.text, "ring-2", stage.ring)
                          : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      )}
                    >
                      {stage.label.replace("Closed ", "")}
                    </button>
                  );
                })}
              </div>
            </div>

            {lostPrompt && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 space-y-2.5">
                <div className="text-xs font-semibold text-rose-800">
                  Select a reason for marking Closed Lost
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={lostReason}
                    onChange={(e) => setLostReason(e.target.value)}
                    className="flex-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
                  >
                    {LOST_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setLostPrompt(false)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStageChange("LOST", lostReason)}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Confirm Lost
                  </button>
                </div>
              </div>
            )}

            {deal.nextStep && (
              <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200/70 bg-indigo-50/60 px-3.5 py-2.5 text-xs">
                <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                <div>
                  <span className="font-semibold text-indigo-800">Next step: </span>
                  <span className="text-slate-700">{deal.nextStep}</span>
                </div>
              </div>
            )}

            {deal.tags && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-slate-400" />
                {deal.tags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
                  .map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
              </div>
            )}

            {deal.stage === "LOST" && deal.lostReason && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-xs text-rose-700">
                <span className="font-semibold">Closed-Lost reason:</span>{" "}
                {deal.lostReason}
              </div>
            )}

            {/* Key details card */}
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 text-sm">
                <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <div className="text-[10px] font-medium uppercase text-slate-400">
                    Company
                  </div>
                  {deal.company ? (
                    <Link
                      href={`/companies/${deal.company.id}`}
                      onClick={onClose}
                      className="truncate font-medium text-indigo-600 hover:underline"
                    >
                      {deal.company.name}
                    </Link>
                  ) : (
                    <span className="text-slate-500">Unassigned</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <User className="h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <div className="text-[10px] font-medium uppercase text-slate-400">
                    Primary Contact
                  </div>
                  {deal.contact ? (
                    <Link
                      href={`/contacts/${deal.contact.id}`}
                      onClick={onClose}
                      className="truncate font-medium text-indigo-600 hover:underline"
                    >
                      {fullName(deal.contact.firstName, deal.contact.lastName)}
                    </Link>
                  ) : (
                    <span className="text-slate-500">Unassigned</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <div className="text-[10px] font-medium uppercase text-slate-400">
                    Expected Close
                  </div>
                  <div className="font-medium text-slate-800">
                    {formatShortDate(deal.expectedCloseDate)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                  {deal.owner
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </div>
                <div>
                  <div className="text-[10px] font-medium uppercase text-slate-400">
                    Owner
                  </div>
                  <div className="font-medium text-slate-800">{deal.owner}</div>
                </div>
              </div>
            </div>

            {deal.description && (
              <div>
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Overview
                </div>
                <p className="text-sm leading-relaxed text-slate-600">
                  {deal.description}
                </p>
              </div>
            )}

            {/* Tabs */}
            <div>
              <div className="mb-4 flex items-center justify-between border-b border-slate-200">
                <div className="flex gap-5">
                  <button
                    type="button"
                    onClick={() => setTab("timeline")}
                    className={cn(
                      "border-b-2 pb-2.5 text-sm font-medium transition-colors",
                      tab === "timeline"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    )}
                  >
                    Activity ({deal.activities.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("tasks")}
                    className={cn(
                      "border-b-2 pb-2.5 text-sm font-medium transition-colors",
                      tab === "tasks"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    )}
                  >
                    Tasks ({openTaskCount} open)
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(true)}
                  className="mb-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add task
                </button>
              </div>

              {tab === "timeline" ? (
                <ActivityTimeline
                  activities={deal.activities}
                  dealId={deal.id}
                  companyId={deal.companyId}
                  contactId={deal.contactId}
                  onRefresh={() => {
                    loadDeal();
                    onUpdated();
                  }}
                />
              ) : (
                <div className="space-y-2.5">
                  {deal.tasks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
                      No tasks linked to this deal yet.
                    </div>
                  ) : (
                    deal.tasks.map((t) => (
                      <TaskItem
                        key={t.id}
                        task={t}
                        onToggle={handleToggleTask}
                        compact
                      />
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="py-16 text-center text-sm text-slate-500">
            Deal not found.
          </div>
        )}
      </Drawer>

      {deal && (
        <>
          <DealModal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            deal={deal}
            onSaved={() => {
              loadDeal();
              onUpdated();
            }}
          />
          <TaskModal
            open={taskModalOpen}
            onClose={() => setTaskModalOpen(false)}
            defaultDealId={deal.id}
            defaultCompanyId={deal.companyId ?? undefined}
            defaultContactId={deal.contactId ?? undefined}
            onSaved={() => {
              loadDeal();
              onUpdated();
            }}
          />
          <EmailComposerModal
            open={emailOpen}
            onClose={() => setEmailOpen(false)}
            context={{
              toEmail: deal.contact?.email,
              firstName: deal.contact?.firstName,
              lastName: deal.contact?.lastName,
              companyName: deal.company?.name,
              dealTitle: deal.title,
              dealValue: deal.value,
              owner: deal.owner,
              dealId: deal.id,
              contactId: deal.contactId,
              companyId: deal.companyId,
            }}
            onLogged={() => {
              loadDeal();
              onUpdated();
            }}
          />
        </>
      )}
    </>
  );
}
