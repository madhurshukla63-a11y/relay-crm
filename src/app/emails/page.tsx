"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Mail,
  Pencil,
  Trash2,
  Send,
  Loader2,
  Copy,
  Check,
} from "lucide-react";
import { MERGE_VARIABLES, TEMPLATE_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { EmailTemplateItem } from "@/lib/types";
import { Modal } from "@/components/ui/modal";
import { EmailComposerModal } from "@/components/modals/email-composer-modal";
import { useToast } from "@/components/ui/toast";

export default function EmailsPage() {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<EmailTemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<EmailTemplateItem | null>(null);
  const [composerTpl, setComposerTpl] = useState<EmailTemplateItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const qs = category ? `?category=${category}` : "";
    try {
      const res = await fetch(`/api/templates${qs}`);
      if (res.ok) setTemplates(await res.json());
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (tpl: EmailTemplateItem) => {
    if (!window.confirm(`Delete template "${tpl.name}"?`)) return;
    const res = await fetch(`/api/templates/${tpl.id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Template deleted");
      load();
    }
  };

  const handleCopy = async (tpl: EmailTemplateItem) => {
    await navigator.clipboard.writeText(`Subject: ${tpl.subject}\n\n${tpl.body}`);
    setCopiedId(tpl.id);
    toast("Template copied");
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Email Templates
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Reusable sales playbooks with dynamic merge variables and one-click logging.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setComposerTpl({ id: "", name: "", subject: "", body: "", category: "FOLLOW_UP", usageCount: 0, createdAt: "", updatedAt: "" })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Send className="h-3.5 w-3.5" />
            Blank Email
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setEditorOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Template
          </button>
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
            category === ""
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:bg-slate-100"
          )}
        >
          All Categories
        </button>
        {TEMPLATE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              category === cat.id
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Mail className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No templates in this category
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {templates.map((tpl) => {
            const cat = TEMPLATE_CATEGORIES.find((c) => c.id === tpl.category);
            return (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:border-indigo-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          cat?.bg ?? "bg-slate-100",
                          cat?.text ?? "text-slate-700"
                        )}
                      >
                        {cat?.label ?? tpl.category}
                      </span>
                      <h3 className="mt-2 text-base font-semibold text-slate-900">
                        {tpl.name}
                      </h3>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                      Used {tpl.usageCount}×
                    </span>
                  </div>

                  <div className="mt-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                    Subject: {tpl.subject}
                  </div>
                  <p className="mt-2.5 line-clamp-4 whitespace-pre-wrap text-xs leading-relaxed text-slate-500">
                    {tpl.body}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(tpl)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      title="Copy template"
                    >
                      {copiedId === tpl.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(tpl);
                        setEditorOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      title="Edit template"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(tpl)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete template"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setComposerTpl(tpl)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Use Template
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editorOpen && (
        <TemplateEditorModal
          template={editing}
          onClose={() => setEditorOpen(false)}
          onSaved={() => {
            setEditorOpen(false);
            load();
          }}
        />
      )}

      <EmailComposerModal
        open={Boolean(composerTpl)}
        initialTemplate={composerTpl?.id ? composerTpl : null}
        onClose={() => setComposerTpl(null)}
        onLogged={load}
      />
    </div>
  );
}

function TemplateEditorModal({
  template,
  onClose,
  onSaved,
}: {
  template: EmailTemplateItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: template?.name ?? "",
    category: template?.category ?? "FOLLOW_UP",
    subject: template?.subject ?? "",
    body: template?.body ?? "",
  });

  const insertVar = (variable: string) => {
    setForm((prev) => ({ ...prev, body: `${prev.body}${variable}` }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        template ? `/api/templates/${template.id}` : "/api/templates",
        {
          method: template ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Failed to save template", "error");
        return;
      }
      toast(template ? "Template updated" : "Template created");
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

  return (
    <Modal
      open
      onClose={onClose}
      title={template ? "Edit Email Template" : "New Email Template"}
      description="Click any merge variable pill below to insert it into your message."
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Template Name *
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Executive Follow-up"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputCls}
            >
              {TEMPLATE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Subject Line *
          </label>
          <input
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Quick question about {{dealTitle}}"
            className={inputCls}
          />
        </div>
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-700">
              Message Body *
            </label>
            <div className="flex flex-wrap gap-1">
              {MERGE_VARIABLES.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => insertVar(v.key)}
                  className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  {v.key}
                </button>
              ))}
            </div>
          </div>
          <textarea
            required
            rows={8}
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            placeholder="Hi {{firstName}},..."
            className={inputCls}
          />
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {template ? "Save Template" : "Create Template"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
