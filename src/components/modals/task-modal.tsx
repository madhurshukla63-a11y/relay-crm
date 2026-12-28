"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { PRIORITIES, SALES_OWNERS, TASK_TYPES } from "@/lib/constants";
import { fullName, toDateInputValue } from "@/lib/utils";
import type { TaskSummary } from "@/lib/types";

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (task: TaskSummary) => void;
  task?: TaskSummary | null;
  defaultDealId?: string;
  defaultCompanyId?: string;
  defaultContactId?: string;
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";
const labelCls = "mb-1 block text-xs font-medium text-slate-700";

export function TaskModal({
  open,
  onClose,
  onSaved,
  task,
  defaultDealId,
  defaultCompanyId,
  defaultContactId,
}: TaskModalProps) {
  if (!open) return null;
  return (
    <TaskModalForm
      key={`${task?.id ?? "new"}-${defaultDealId ?? ""}-${defaultCompanyId ?? ""}-${defaultContactId ?? ""}`}
      onClose={onClose}
      onSaved={onSaved}
      task={task}
      defaultDealId={defaultDealId}
      defaultCompanyId={defaultCompanyId}
      defaultContactId={defaultContactId}
    />
  );
}

function TaskModalForm({
  onClose,
  onSaved,
  task,
  defaultDealId,
  defaultCompanyId,
  defaultContactId,
}: Omit<TaskModalProps, "open">) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [deals, setDeals] = useState<Array<{ id: string; title: string }>>([]);
  const [companies, setCompanies] = useState<Array<{ id: string; name: string }>>([]);
  const [contacts, setContacts] = useState<
    Array<{ id: string; firstName: string; lastName: string }>
  >([]);

  const [form, setForm] = useState({
    title: task?.title ?? "",
    description: task?.description ?? "",
    type: task?.type ?? "FOLLOW_UP",
    priority: task?.priority ?? "MEDIUM",
    dueDate: task ? toDateInputValue(task.dueDate) : toDateInputValue(new Date()),
    owner: task?.owner ?? "Alex Morgan",
    dealId: task?.dealId ?? defaultDealId ?? "",
    companyId: task?.companyId ?? defaultCompanyId ?? "",
    contactId: task?.contactId ?? defaultContactId ?? "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/deals").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/companies").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/contacts").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([d, c, p]) => {
        setDeals(d);
        setCompanies(c);
        setContacts(p);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(task ? `/api/tasks/${task.id}` : "/api/tasks", {
        method: task ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Failed to save task", "error");
        return;
      }
      toast(task ? "Task updated" : "Task created");
      onSaved(data);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={task ? "Edit task" : "New follow-up task"}
      description="Schedule calls, emails, demos, or next steps."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Task title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Send revised proposal pricing"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className={inputCls}
            >
              {TASK_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className={inputCls}
            >
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Due date</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Owner</label>
            <select
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
              className={inputCls}
            >
              {SALES_OWNERS.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Linked deal</label>
            <select
              value={form.dealId}
              onChange={(e) => setForm({ ...form, dealId: e.target.value })}
              className={inputCls}
            >
              <option value="">None</option>
              {deals.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Company</label>
            <select
              value={form.companyId}
              onChange={(e) => setForm({ ...form, companyId: e.target.value })}
              className={inputCls}
            >
              <option value="">None</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Contact</label>
            <select
              value={form.contactId}
              onChange={(e) => setForm({ ...form, contactId: e.target.value })}
              className={inputCls}
            >
              <option value="">None</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {fullName(c.firstName, c.lastName)}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Notes</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Optional context or checklist..."
              className={inputCls}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {task ? "Save changes" : "Create task"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
