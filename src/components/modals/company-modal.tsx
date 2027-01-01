"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { COMPANY_SIZES, INDUSTRIES } from "@/lib/constants";
import type { CompanySummary } from "@/lib/types";

interface CompanyModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (company: CompanySummary) => void;
  company?: CompanySummary | null;
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";
const labelCls = "mb-1 block text-xs font-medium text-slate-700";

export function CompanyModal({
  open,
  onClose,
  onSaved,
  company,
}: CompanyModalProps) {
  if (!open) return null;
  return (
    <CompanyModalForm
      key={company?.id ?? "new"}
      onClose={onClose}
      onSaved={onSaved}
      company={company}
    />
  );
}

function CompanyModalForm({
  onClose,
  onSaved,
  company,
}: Omit<CompanyModalProps, "open">) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: company?.name ?? "",
    domain: company?.domain ?? "",
    industry: company?.industry ?? "",
    size: company?.size ?? "",
    website: company?.website ?? "",
    phone: company?.phone ?? "",
    address: company?.address ?? "",
    annualRevenue:
      company?.annualRevenue != null ? String(company.annualRevenue) : "",
    notes: company?.notes ?? "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        annualRevenue: form.annualRevenue ? Number(form.annualRevenue) : null,
      };
      const res = await fetch(
        company ? `/api/companies/${company.id}` : "/api/companies",
        {
          method: company ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Failed to save company", "error");
        return;
      }
      toast(company ? "Company updated" : "Company created");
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
      title={company ? "Edit company" : "Add company"}
      description="Store account details, industry, and firmographics."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Company name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Acme Robotics"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Domain</label>
            <input
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
              placeholder="acmerobotics.io"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Industry</label>
            <select
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className={inputCls}
            >
              <option value="">Select industry...</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Company size</label>
            <select
              value={form.size}
              onChange={(e) => setForm({ ...form, size: e.target.value })}
              className={inputCls}
            >
              <option value="">Select size...</option>
              {COMPANY_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s} employees
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Annual revenue (INR ₹)</label>
            <input
              type="number"
              min="0"
              value={form.annualRevenue}
              onChange={(e) =>
                setForm({ ...form, annualRevenue: e.target.value })
              }
              placeholder="e.g. 25000000"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 (415) 555-0100"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Website</label>
            <input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://acmerobotics.io"
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="City, State / Street address"
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Account context, priorities, or procurement notes..."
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
            {company ? "Save changes" : "Create company"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
