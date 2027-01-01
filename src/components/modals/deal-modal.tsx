"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { DEAL_STAGES, LOST_REASONS, PRIORITIES, SALES_OWNERS, STAGE_MAP, type DealStageId } from "@/lib/constants";
import { fullName, toDateInputValue } from "@/lib/utils";
import type { DealSummary } from "@/lib/types";

interface DealModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (deal: DealSummary) => void;
  deal?: DealSummary | null;
  defaultStage?: string;
  defaultCompanyId?: string;
  defaultContactId?: string;
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";
const labelCls = "mb-1 block text-xs font-medium text-slate-700";

export function DealModal({
  open,
  onClose,
  onSaved,
  deal,
  defaultStage = "LEAD",
  defaultCompanyId,
  defaultContactId,
}: DealModalProps) {
  if (!open) return null;
  return (
    <DealModalForm
      key={`${deal?.id ?? "new"}-${defaultStage}-${defaultCompanyId ?? ""}-${defaultContactId ?? ""}`}
      onClose={onClose}
      onSaved={onSaved}
      deal={deal}
      defaultStage={defaultStage}
      defaultCompanyId={defaultCompanyId}
      defaultContactId={defaultContactId}
    />
  );
}

function DealModalForm({
  onClose,
  onSaved,
  deal,
  defaultStage = "LEAD",
  defaultCompanyId,
  defaultContactId,
}: Omit<DealModalProps, "open">) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [companies, setCompanies] = useState<Array<{ id: string; name: string }>>([]);
  const [contacts, setContacts] = useState<
    Array<{ id: string; firstName: string; lastName: string; companyId: string | null }>
  >([]);

  const initialStage = deal?.stage ?? defaultStage;
  const [form, setForm] = useState({
    title: deal?.title ?? "",
    value: deal ? String(deal.value) : "",
    stage: initialStage,
    probability: String(
      deal?.probability ?? STAGE_MAP[initialStage as DealStageId]?.probability ?? 15
    ),
    expectedCloseDate: toDateInputValue(deal?.expectedCloseDate),
    priority: deal?.priority ?? "MEDIUM",
    owner: deal?.owner ?? "Alex Morgan",
    companyId: deal?.companyId ?? defaultCompanyId ?? "",
    contactId: deal?.contactId ?? defaultContactId ?? "",
    nextStep: deal?.nextStep ?? "",
    lostReason: deal?.lostReason ?? "",
    tags: deal?.tags ?? "",
    description: deal?.description ?? "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/companies").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/contacts").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([comp, cont]) => {
        setCompanies(comp);
        setContacts(cont);
      })
      .catch(() => {});
  }, []);

  const handleStageChange = (newStage: string) => {
    const prob = STAGE_MAP[newStage as DealStageId]?.probability ?? 15;
    setForm((prev) => ({ ...prev, stage: newStage, probability: String(prob) }));
  };

  const filteredContacts = form.companyId
    ? contacts.filter((c) => !c.companyId || c.companyId === form.companyId)
    : contacts;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        value: Number(form.value || 0),
        probability: Number(form.probability || 0),
      };
      const res = await fetch(deal ? `/api/deals/${deal.id}` : "/api/deals", {
        method: deal ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Failed to save deal", "error");
        return;
      }
      toast(deal ? "Deal updated" : "Deal added to pipeline");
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
      title={deal ? "Edit deal" : "New deal"}
      description="Track opportunity value, close date, and pipeline stage."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Deal title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Acme Corp — Enterprise Annual"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Value (INR ₹)</label>
            <input
              type="number"
              min="0"
              step="100"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              placeholder="50000"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Expected close date</label>
            <input
              type="date"
              value={form.expectedCloseDate}
              onChange={(e) =>
                setForm({ ...form, expectedCloseDate: e.target.value })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Pipeline stage</label>
            <select
              value={form.stage}
              onChange={(e) => handleStageChange(e.target.value)}
              className={inputCls}
            >
              {DEAL_STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Win probability (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={form.probability}
              onChange={(e) =>
                setForm({ ...form, probability: e.target.value })
              }
              className={inputCls}
            />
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
            <label className={labelCls}>Deal owner</label>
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
          <div>
            <label className={labelCls}>Company</label>
            <select
              value={form.companyId}
              onChange={(e) => setForm({ ...form, companyId: e.target.value })}
              className={inputCls}
            >
              <option value="">No company</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Primary contact</label>
            <select
              value={form.contactId}
              onChange={(e) => setForm({ ...form, contactId: e.target.value })}
              className={inputCls}
            >
              <option value="">No contact</option>
              {filteredContacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {fullName(c.firstName, c.lastName)}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Next step</label>
            <input
              value={form.nextStep}
              onChange={(e) => setForm({ ...form, nextStep: e.target.value })}
              placeholder="e.g. Send revised MSA to legal by Friday"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Tags (comma-separated)</label>
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="enterprise, commit, legal"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Lost reason (if Closed Lost)</label>
            <select
              value={form.lostReason}
              onChange={(e) => setForm({ ...form, lostReason: e.target.value })}
              className={inputCls}
            >
              <option value="">None</option>
              {LOST_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Summary & notes</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Scope, key blockers, or decision criteria..."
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
            {deal ? "Save changes" : "Create deal"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
