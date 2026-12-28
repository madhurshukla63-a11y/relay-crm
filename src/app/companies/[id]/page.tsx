"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Globe,
  Phone,
  MapPin,
  Pencil,
  Trash2,
  Plus,
  Loader2,
  Users,
} from "lucide-react";
import { avatarColor, cn, formatCurrency, fullName, getInitials } from "@/lib/utils";
import type {
  ActivitySummary,
  CompanySummary,
  ContactSummary,
  DealSummary,
  TaskSummary,
} from "@/lib/types";
import { ContactStatusBadge, StageBadge } from "@/components/ui/badge";
import { ActivityTimeline } from "@/components/activity-timeline";
import { TaskItem } from "@/components/task-item";
import { CompanyModal } from "@/components/modals/company-modal";
import { ContactModal } from "@/components/modals/contact-modal";
import { DealModal } from "@/components/modals/deal-modal";
import { TaskModal } from "@/components/modals/task-modal";
import { useToast } from "@/components/ui/toast";

interface CompanyDetail extends CompanySummary {
  contacts: ContactSummary[];
  deals: DealSummary[];
  tasks: TaskSummary[];
  activities: ActivitySummary[];
}

export default function CompanyDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const [company, setCompany] = useState<CompanyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/companies/${params.id}`);
      if (res.ok) setCompany(await res.json());
      else setCompany(null);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!company) return;
    if (!window.confirm(`Delete "${company.name}"?`)) return;
    const res = await fetch(`/api/companies/${company.id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Company deleted");
      router.push("/companies");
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
      load();
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 text-center">
        <p className="text-sm text-slate-500">Company not found.</p>
        <Link
          href="/companies"
          className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline"
        >
          ← Back to Companies
        </Link>
      </div>
    );
  }

  const openPipeline = company.deals
    .filter((d) => d.stage !== "WON" && d.stage !== "LOST")
    .reduce((sum, d) => sum + d.value, 0);
  const wonRevenue = company.deals
    .filter((d) => d.stage === "WON")
    .reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <Link
        href="/companies"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Companies
      </Link>

      {/* Header card */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold",
              avatarColor(company.name)
            )}
          >
            {getInitials(company.name)}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {company.name}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {[
                company.industry,
                company.size ? `${company.size} employees` : null,
                company.annualRevenue
                  ? `${formatCurrency(company.annualRevenue, true)} ARR`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ") || "Account"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
              {company.domain && (
                <a
                  href={company.website ?? `https://${company.domain}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-indigo-600"
                >
                  <Globe className="h-3.5 w-3.5 text-slate-400" />
                  {company.domain}
                </a>
              )}
              {company.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {company.phone}
                </span>
              )}
              {company.address && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {company.address}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Rollup stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Open Pipeline</div>
          <div className="mt-1 text-xl font-bold text-slate-900">
            {formatCurrency(openPipeline)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Closed Won</div>
          <div className="mt-1 text-xl font-bold text-emerald-600">
            {formatCurrency(wonRevenue)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Stakeholders</div>
          <div className="mt-1 flex items-center gap-2 text-xl font-bold text-slate-900">
            <Users className="h-4 w-4 text-slate-400" />
            {company.contacts.length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {company.notes && (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <h2 className="mb-2 text-sm font-semibold text-slate-900">
                Account Notes
              </h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {company.notes}
              </p>
            </section>
          )}

          {/* Contacts */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Contacts ({company.contacts.length})
              </h2>
              <button
                type="button"
                onClick={() => setContactModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
            <div className="space-y-2">
              {company.contacts.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  No contacts added yet.
                </p>
              ) : (
                company.contacts.map((c) => {
                  const name = fullName(c.firstName, c.lastName);
                  return (
                    <Link
                      key={c.id}
                      href={`/contacts/${c.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition-colors hover:border-indigo-200 hover:bg-white"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                            avatarColor(name)
                          )}
                        >
                          {getInitials(name)}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-slate-900">
                            {name}
                          </div>
                          <div className="truncate text-xs text-slate-500">
                            {c.jobTitle ?? c.email ?? "—"}
                          </div>
                        </div>
                      </div>
                      <ContactStatusBadge status={c.status} />
                    </Link>
                  );
                })
              )}
            </div>
          </section>

          {/* Deals */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Deals ({company.deals.length})
              </h2>
              <button
                type="button"
                onClick={() => setDealModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" />
                New Deal
              </button>
            </div>
            <div className="space-y-2">
              {company.deals.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  No opportunities yet.
                </p>
              ) : (
                company.deals.map((d) => (
                  <Link
                    key={d.id}
                    href={`/pipeline?deal=${d.id}`}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition-colors hover:border-indigo-200 hover:bg-white"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="truncate text-sm font-medium text-slate-900">
                        {d.title}
                      </div>
                      <div className="mt-1">
                        <StageBadge stage={d.stage} />
                      </div>
                    </div>
                    <div className="shrink-0 text-sm font-bold text-slate-900">
                      {formatCurrency(d.value)}
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>

          {/* Tasks */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Tasks ({company.tasks.filter((t) => t.status === "OPEN").length}{" "}
                open)
              </h2>
              <button
                type="button"
                onClick={() => setTaskModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Task
              </button>
            </div>
            <div className="space-y-2">
              {company.tasks.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  No tasks linked yet.
                </p>
              ) : (
                company.tasks.map((t) => (
                  <TaskItem
                    key={t.id}
                    task={t}
                    onToggle={handleToggleTask}
                    compact
                  />
                ))
              )}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-7">
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Account Activity Timeline
          </h2>
          <ActivityTimeline
            activities={company.activities}
            companyId={company.id}
            onRefresh={load}
            showEntityLinks
          />
        </section>
      </div>

      <CompanyModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        company={company}
        onSaved={load}
      />
      <ContactModal
        open={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        defaultCompanyId={company.id}
        onSaved={load}
      />
      <DealModal
        open={dealModalOpen}
        onClose={() => setDealModalOpen(false)}
        defaultCompanyId={company.id}
        onSaved={load}
      />
      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        defaultCompanyId={company.id}
        onSaved={load}
      />
    </div>
  );
}
