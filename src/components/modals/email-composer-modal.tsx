"use client";

import React, { useEffect, useState } from "react";
import {
  Send,
  Copy,
  ExternalLink,
  Check,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";
import type { EmailTemplateItem } from "@/lib/types";

export interface EmailComposerContext {
  toEmail?: string | null;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  dealTitle?: string;
  dealValue?: number;
  owner?: string;
  dealId?: string | null;
  contactId?: string | null;
  companyId?: string | null;
}

interface EmailComposerModalProps {
  open: boolean;
  onClose: () => void;
  context?: EmailComposerContext;
  initialTemplate?: EmailTemplateItem | null;
  onLogged?: () => void;
}

function interpolate(text: string, ctx?: EmailComposerContext): string {
  return text
    .replaceAll("{{firstName}}", ctx?.firstName || "there")
    .replaceAll("{{lastName}}", ctx?.lastName || "")
    .replaceAll("{{company}}", ctx?.companyName || "your team")
    .replaceAll("{{dealTitle}}", ctx?.dealTitle || "our proposal")
    .replaceAll(
      "{{dealValue}}",
      ctx?.dealValue != null ? formatCurrency(ctx.dealValue) : "$0"
    )
    .replaceAll("{{owner}}", ctx?.owner || "Alex Morgan");
}

export function EmailComposerModal({
  open,
  onClose,
  context,
  initialTemplate,
  onLogged,
}: EmailComposerModalProps) {
  if (!open) return null;
  return (
    <EmailComposerInner
      key={`${context?.contactId ?? context?.dealId ?? "global"}-${initialTemplate?.id ?? "none"}`}
      onClose={onClose}
      context={context}
      initialTemplate={initialTemplate}
      onLogged={onLogged}
    />
  );
}

function EmailComposerInner({
  onClose,
  context,
  initialTemplate,
  onLogged,
}: Omit<EmailComposerModalProps, "open">) {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<EmailTemplateItem[]>([]);
  const [selectedTplId, setSelectedTplId] = useState<string>(
    initialTemplate?.id ?? ""
  );
  const [to, setTo] = useState(context?.toEmail ?? "");
  const [subject, setSubject] = useState(
    initialTemplate ? interpolate(initialTemplate.subject, context) : ""
  );
  const [body, setBody] = useState(
    initialTemplate ? interpolate(initialTemplate.body, context) : ""
  );
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/templates")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => setTemplates(rows))
      .catch(() => {});
  }, []);

  const applyTemplate = (id: string) => {
    setSelectedTplId(id);
    const tpl = templates.find((t) => t.id === id);
    if (!tpl) return;
    setSubject(interpolate(tpl.subject, context));
    setBody(interpolate(tpl.body, context));
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    toast("Email copied to clipboard");
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleLogEmail = async (openMailClient: boolean) => {
    if (!subject.trim() || !body.trim()) {
      toast("Subject and message body are required", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "EMAIL",
          title: `Email: ${subject.trim()}`,
          body: `${to ? `To: ${to}\n\n` : ""}${body.trim()}`,
          author: context?.owner ?? "Alex Morgan",
          dealId: context?.dealId ?? null,
          contactId: context?.contactId ?? null,
          companyId: context?.companyId ?? null,
        }),
      });
      if (!res.ok) {
        toast("Failed to log email activity", "error");
        return;
      }
      if (selectedTplId) {
        fetch(`/api/templates/${selectedTplId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ incrementUsage: true }),
        }).catch(() => {});
      }
      if (openMailClient && to) {
        const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(mailto, "_blank");
      }
      toast("Email logged to CRM timeline");
      onLogged?.();
      onClose();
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
      title="Compose & Log Email"
      description="Apply a template with live merge variables, copy or launch your email client, and auto-log to the timeline."
      maxWidth="xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <Sparkles className="h-4 w-4 shrink-0 text-indigo-600" />
          <select
            value={selectedTplId}
            onChange={(e) => applyTemplate(e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Choose an email template...</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.category.replace("_", " ")})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Recipient Email
            </label>
            <input
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="name@company.com"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Subject
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject line..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Message
            </label>
            <textarea
              rows={9}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message or pick a template above..."
              className={`${inputCls} leading-relaxed`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy text"}
          </button>

          <div className="flex items-center gap-2">
            {to && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleLogEmail(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Mail & Log
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleLogEmail(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Log Email Activity
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
