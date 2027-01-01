"use client";

import React, { useEffect, useState } from "react";
import {
  Save,
  Download,
  Upload,
  Loader2,
  Sun,
  Moon,
  Database,
  Target,
} from "lucide-react";
import { SALES_OWNERS } from "@/lib/constants";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/components/ui/toast";
import { CsvImportModal } from "@/components/modals/csv-import-modal";

export default function SettingsPage() {
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [form, setForm] = useState({
    workspaceName: "Relay CRM",
    companyName: "Relay Revenue Team",
    monthlyQuota: "180000",
    quarterlyQuota: "520000",
    defaultOwner: "Alex Morgan",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setForm({
            workspaceName: d.workspaceName ?? "Relay CRM",
            companyName: d.companyName ?? "Relay Revenue Team",
            monthlyQuota: String(d.monthlyQuota ?? 180000),
            quarterlyQuota: String(d.quarterlyQuota ?? 520000),
            defaultOwner: d.defaultOwner ?? "Alex Morgan",
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceName: form.workspaceName,
          companyName: form.companyName,
          monthlyQuota: Number(form.monthlyQuota || 0),
          quarterlyQuota: Number(form.quarterlyQuota || 0),
          defaultOwner: form.defaultOwner,
        }),
      });
      if (res.ok) toast("Workspace settings saved");
      else toast("Failed to save settings", "error");
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Workspace Settings
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Configure revenue targets, appearance, and bulk CSV data import/export.
        </p>
      </div>

      {/* Quota & General */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Target className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">
            General & Revenue Quotas
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Workspace Name
            </label>
            <input
              value={form.workspaceName}
              onChange={(e) => setForm({ ...form, workspaceName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Team / Organization
            </label>
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Monthly Revenue Target (INR ₹)
            </label>
            <input
              type="number"
              min="0"
              step="5000"
              value={form.monthlyQuota}
              onChange={(e) => setForm({ ...form, monthlyQuota: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Quarterly Revenue Target (INR ₹)
            </label>
            <input
              type="number"
              min="0"
              step="10000"
              value={form.quarterlyQuota}
              onChange={(e) => setForm({ ...form, quarterlyQuota: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Default Deal Owner
            </label>
            <select
              value={form.defaultOwner}
              onChange={(e) => setForm({ ...form, defaultOwner: e.target.value })}
              className={inputCls}
            >
              {SALES_OWNERS.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save Changes
          </button>
        </div>
      </form>

      {/* Appearance */}
      <section className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-6">
        <div className="flex items-center gap-3">
          {theme === "dark" ? (
            <Moon className="h-5 w-5 text-indigo-400" />
          ) : (
            <Sun className="h-5 w-5 text-amber-500" />
          )}
          <div>
            <h2 className="text-base font-semibold text-slate-900">Appearance</h2>
            <p className="text-xs text-slate-500">
              Currently using <strong className="capitalize">{theme}</strong> theme.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          Switch to {theme === "dark" ? "Light" : "Dark"} Mode
        </button>
      </section>

      {/* Data Import & Export */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Database className="h-4 w-4 text-emerald-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Data Management (CSV Import & Export)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <a
            href="/api/export?entity=deals"
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-indigo-300 hover:bg-white"
          >
            <span>Export Deals</span>
            <Download className="h-4 w-4 text-slate-400" />
          </a>
          <a
            href="/api/export?entity=contacts"
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-indigo-300 hover:bg-white"
          >
            <span>Export Contacts</span>
            <Download className="h-4 w-4 text-slate-400" />
          </a>
          <a
            href="/api/export?entity=companies"
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-indigo-300 hover:bg-white"
          >
            <span>Export Companies</span>
            <Download className="h-4 w-4 text-slate-400" />
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div>
            <div className="text-sm font-semibold text-slate-900">
              Bulk Import Contacts
            </div>
            <div className="text-xs text-slate-500">
              Upload a CSV or paste rows — auto-creates companies and skips duplicate emails.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
        </div>
      </section>

      <CsvImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={() => toast("Import finished — check Contacts!")}
      />
    </div>
  );
}
