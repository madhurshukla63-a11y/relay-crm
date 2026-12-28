"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Pencil,
  Trash2,
  Plus,
  Loader2,
  Send,
} from "lucide-react";
import { avatarColor, cn, formatCurrency, formatShortDate, fullName, getInitials } from "@/lib/utils";
import { CONTACT_SOURCES } from "@/lib/constants";
import type { ActivitySummary, ContactSummary, DealSummary, TaskSummary } from "@/lib/types";
import { ContactStatusBadge, StageBadge } from "@/components/ui/badge";
import { ActivityTimeline } from "@/components/activity-timeline";
import { TaskItem } from "@/components/task-item";
import { ContactModal } from "@/components/modals/contact-modal";
import { DealModal } from "@/components/modals/deal-modal";
import { TaskModal } from "@/components/modals/task-modal";
import { EmailComposerModal } from "@/components/modals/email-composer-modal";
import { useToast } from "@/components/ui/toast";

interface ContactDetail extends ContactSummary {
  deals: DealSummary[];
  tasks: TaskSummary[];
  activities: ActivitySummary[];
}

export default function ContactDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const [contact, setContact] = useState<ContactDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/contacts/${params.id}`);
      if (res.ok) setContact(await res.json());
      else setContact(null);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!contact) return;
    const name = fullName(contact.firstName, contact.lastName);
    if (!window.confirm(`Delete "${name}"?`)) return;
    const res = await fetch(`/api/contacts/${contact.id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Contact deleted");
      router.push("/contacts");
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

  if (!contact) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 text-center">
        <p className="text-sm text-slate-500">Contact not found.</p>
        <Link
          href="/contacts"
          className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline"
        >
          ← Back to Contacts
        </Link>
      </div>
    );
  }

  const name = fullName(contact.firstName, contact.lastName);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <Link
        href="/contacts"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Contacts
      </Link>

      {/* Profile Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold",
              avatarColor(name)
            )}
          >
            {getInitials(name)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {name}
              </h1>
              <ContactStatusBadge status={contact.status} />
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              {contact.jobTitle ?? "No title"}
              {contact.company && (
                <>
                  {" "}
                  at{" "}
                  <Link
                    href={`/companies/${contact.company.id}`}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    {contact.company.name}
                  </Link>
                </>
              )}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-indigo-600"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {contact.email}
                </a>
              )}
              {contact.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {contact.phone}
                </span>
              )}
              {contact.company && (
                <Link
                  href={`/companies/${contact.company.id}`}
                  className="inline-flex items-center gap-1.5 hover:text-indigo-600"
                >
                  <Building2 className="h-3.5 w-3.5 text-slate-400" />
                  {contact.company.name}
                </Link>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEmailModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Send className="h-3.5 w-3.5" />
            Email
          </button>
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

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Deals & Tasks & Details */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">
              Contact Details
            </h2>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Lead source</dt>
                <dd className="font-medium text-slate-900">
                  {CONTACT_SOURCES.find((s) => s.id === contact.source)?.label ??
                    contact.source}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Created</dt>
                <dd className="font-medium text-slate-900">
                  {formatShortDate(contact.createdAt)}
                </dd>
              </div>
              {contact.notes && (
                <div className="border-t border-slate-100 pt-2.5">
                  <dt className="mb-1 text-slate-500">Notes</dt>
                  <dd className="whitespace-pre-wrap leading-relaxed text-slate-700">
                    {contact.notes}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Deals ({contact.deals.length})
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
              {contact.deals.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  No deals linked yet.
                </p>
              ) : (
                contact.deals.map((d) => (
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

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Tasks ({contact.tasks.filter((t) => t.status === "OPEN").length}{" "}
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
              {contact.tasks.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  No tasks scheduled.
                </p>
              ) : (
                contact.tasks.map((t) => (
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

        {/* Right: Activity Timeline */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-7">
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Activity Timeline
          </h2>
          <ActivityTimeline
            activities={contact.activities}
            contactId={contact.id}
            companyId={contact.companyId}
            onRefresh={load}
            showEntityLinks
          />
        </section>
      </div>

      <ContactModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        contact={contact}
        onSaved={load}
      />
      <DealModal
        open={dealModalOpen}
        onClose={() => setDealModalOpen(false)}
        defaultCompanyId={contact.companyId ?? undefined}
        defaultContactId={contact.id}
        onSaved={load}
      />
      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        defaultCompanyId={contact.companyId ?? undefined}
        defaultContactId={contact.id}
        onSaved={load}
      />
      <EmailComposerModal
        open={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        context={{
          toEmail: contact.email,
          firstName: contact.firstName,
          lastName: contact.lastName,
          companyName: contact.company?.name,
          contactId: contact.id,
          companyId: contact.companyId,
        }}
        onLogged={load}
      />
    </div>
  );
}
