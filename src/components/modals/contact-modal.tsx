"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { CONTACT_SOURCES, CONTACT_STATUSES } from "@/lib/constants";
import type { ContactSummary } from "@/lib/types";

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (contact: ContactSummary) => void;
  contact?: ContactSummary | null;
  defaultCompanyId?: string;
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";
const labelCls = "mb-1 block text-xs font-medium text-slate-700";

export function ContactModal({
  open,
  onClose,
  onSaved,
  contact,
  defaultCompanyId,
}: ContactModalProps) {
  if (!open) return null;
  return (
    <ContactModalForm
      key={contact?.id ?? defaultCompanyId ?? "new"}
      onClose={onClose}
      onSaved={onSaved}
      contact={contact}
      defaultCompanyId={defaultCompanyId}
    />
  );
}

function ContactModalForm({
  onClose,
  onSaved,
  contact,
  defaultCompanyId,
}: Omit<ContactModalProps, "open">) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [companies, setCompanies] = useState<Array<{ id: string; name: string }>>([]);
  const [form, setForm] = useState({
    firstName: contact?.firstName ?? "",
    lastName: contact?.lastName ?? "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
    jobTitle: contact?.jobTitle ?? "",
    status: contact?.status ?? "LEAD",
    source: contact?.source ?? "INBOUND",
    location: contact?.location ?? "",
    tags: contact?.tags ?? "",
    companyId: contact?.companyId ?? defaultCompanyId ?? "",
    notes: contact?.notes ?? "",
  });

  useEffect(() => {
    fetch("/api/companies")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => setCompanies(rows))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        contact ? `/api/contacts/${contact.id}` : "/api/contacts",
        {
          method: contact ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Failed to save contact", "error");
        return;
      }
      toast(contact ? "Contact updated" : "Contact created");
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
      title={contact ? "Edit contact" : "Add contact"}
      description="Link stakeholders and champions directly to accounts and deals."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>First name *</label>
            <input
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              placeholder="Elena"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Last name *</label>
            <input
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              placeholder="Rostova"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="elena@company.io"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 (415) 555-0190"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Job title</label>
            <input
              value={form.jobTitle}
              onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
              placeholder="VP of Sales"
              className={inputCls}
            />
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
            <label className={labelCls}>Lifecycle status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className={inputCls}
            >
              {CONTACT_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Lead source</label>
            <select
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
              className={inputCls}
            >
              {CONTACT_SOURCES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Location</label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="San Francisco, CA"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Tags (comma-separated)</label>
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="champion, enterprise"
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Preferences, buying role, or relationship notes..."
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
            {contact ? "Save changes" : "Create contact"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
