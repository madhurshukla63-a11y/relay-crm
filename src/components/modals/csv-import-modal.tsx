"use client";

import React, { useState } from "react";
import { Upload, Loader2, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

interface ParsedRow {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  jobTitle?: string;
  companyName?: string;
  status?: "LEAD" | "ACTIVE" | "CUSTOMER" | "INACTIVE";
  source?: "INBOUND" | "OUTBOUND" | "REFERRAL" | "EVENT" | "PARTNER";
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvText(text: string): ParsedRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, ""));
  const findIdx = (keys: string[]) => headers.findIndex((h) => keys.includes(h));

  const firstIdx = findIdx(["firstname", "first", "first_name"]);
  const lastIdx = findIdx(["lastname", "last", "last_name"]);
  const nameIdx = findIdx(["name", "fullname"]);
  const emailIdx = findIdx(["email", "emailaddress"]);
  const phoneIdx = findIdx(["phone", "telephone", "mobile"]);
  const titleIdx = findIdx(["jobtitle", "title", "role"]);
  const companyIdx = findIdx(["company", "companyname", "account"]);

  const rows: ParsedRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    let firstName = firstIdx >= 0 ? cols[firstIdx] : "";
    let lastName = lastIdx >= 0 ? cols[lastIdx] : "";
    if (!firstName && nameIdx >= 0 && cols[nameIdx]) {
      const parts = cols[nameIdx].split(/\s+/);
      firstName = parts[0] ?? "";
      lastName = parts.slice(1).join(" ") || "-";
    }
    if (!firstName) continue;
    rows.push({
      firstName,
      lastName: lastName || "-",
      email: emailIdx >= 0 ? cols[emailIdx] : undefined,
      phone: phoneIdx >= 0 ? cols[phoneIdx] : undefined,
      jobTitle: titleIdx >= 0 ? cols[titleIdx] : undefined,
      companyName: companyIdx >= 0 ? cols[companyIdx] : undefined,
      status: "LEAD",
      source: "INBOUND",
    });
  }
  return rows;
}

export function CsvImportModal({
  open,
  onClose,
  onImported,
}: {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}) {
  if (!open) return null;
  return <CsvImportInner onClose={onClose} onImported={onImported} />;
}

function CsvImportInner({
  onClose,
  onImported,
}: {
  onClose: () => void;
  onImported: () => void;
}) {
  const { toast } = useToast();
  const [rawText, setRawText] = useState("");
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [importing, setImporting] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawText(text);
    setRows(parseCsvText(text));
  };

  const handlePasteChange = (text: string) => {
    setRawText(text);
    setRows(parseCsvText(text));
  };

  const loadSample = () => {
    const sample = `First Name,Last Name,Email,Job Title,Company,Phone
Aria,Vance,aria@novaops.io,VP of Sales,NovaOps,+1 (415) 555-3101
Mateo,Silva,mateo@cloudloom.com,Head of RevOps,CloudLoom,+1 (212) 555-4490
Chloe,Park,chloe@metricpulse.ai,CRO,MetricPulse,+1 (512) 555-7782`;
    handlePasteChange(sample);
  };

  const handleImport = async () => {
    if (rows.length === 0) return;
    setImporting(true);
    try {
      const res = await fetch("/api/contacts/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Import failed", "error");
        return;
      }
      toast(
        `Imported ${data.created} contact${data.created === 1 ? "" : "s"}${
          data.skipped > 0 ? ` (${data.skipped} skipped duplicate)` : ""
        }`
      );
      onImported();
      onClose();
    } finally {
      setImporting(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Import Contacts via CSV"
      description="Upload a .csv file or paste rows below. New companies are created automatically and duplicate emails are skipped."
      maxWidth="xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="h-8 w-8 text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-slate-800">
                Choose a CSV file or paste data below
              </p>
              <p className="text-xs text-slate-500">
                Columns: First Name, Last Name, Email, Job Title, Company, Phone
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadSample}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Load sample
            </button>
            <label className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
              Upload CSV
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={handleFile}
              />
            </label>
          </div>
        </div>

        <textarea
          rows={5}
          value={rawText}
          onChange={(e) => handlePasteChange(e.target.value)}
          placeholder="First Name,Last Name,Email,Job Title,Company..."
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        />

        {rows.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Ready to import {rows.length} row{rows.length === 1 ? "" : "s"}
            </div>
            <div className="max-h-40 overflow-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-1.5">Name</th>
                    <th className="px-3 py-1.5">Email</th>
                    <th className="px-3 py-1.5">Title</th>
                    <th className="px-3 py-1.5">Company</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.slice(0, 8).map((r, i) => (
                    <tr key={i}>
                      <td className="px-3 py-1.5 font-medium text-slate-900">
                        {r.firstName} {r.lastName}
                      </td>
                      <td className="px-3 py-1.5 text-slate-500">{r.email ?? "—"}</td>
                      <td className="px-3 py-1.5 text-slate-500">{r.jobTitle ?? "—"}</td>
                      <td className="px-3 py-1.5 text-slate-500">{r.companyName ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={rows.length === 0 || importing}
            onClick={handleImport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {importing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            Import {rows.length > 0 ? `${rows.length} Contacts` : "Contacts"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
