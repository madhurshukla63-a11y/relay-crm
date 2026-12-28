"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Building2,
  Users,
  Handshake,
  Globe,
  Pencil,
  Trash2,
  Loader2,
  LayoutGrid,
  List,
  Download,
} from "lucide-react";
import { COMPANY_SIZES, INDUSTRIES } from "@/lib/constants";
import { avatarColor, cn, formatCurrency, getInitials } from "@/lib/utils";
import type { CompanySummary } from "@/lib/types";
import { CompanyModal } from "@/components/modals/company-modal";
import { useToast } from "@/components/ui/toast";

export default function CompaniesPage() {
  const { toast } = useToast();
  const [companies, setCompanies] = useState<CompanySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("");
  const [size, setSize] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CompanySummary | null>(null);

  const loadCompanies = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (industry) params.set("industry", industry);
    if (size) params.set("size", size);
    try {
      const res = await fetch(`/api/companies?${params.toString()}`);
      if (res.ok) setCompanies(await res.json());
    } finally {
      setLoading(false);
    }
  }, [search, industry, size]);

  useEffect(() => {
    const t = window.setTimeout(loadCompanies, 150);
    return () => window.clearTimeout(t);
  }, [loadCompanies]);

  const handleDelete = async (company: CompanySummary) => {
    if (
      !window.confirm(
        `Delete "${company.name}"? Linked contacts and deals will remain unassigned.`
      )
    )
      return;
    const res = await fetch(`/api/companies/${company.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast("Company deleted");
      loadCompanies();
    } else {
      toast("Failed to delete company", "error");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Companies
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {companies.length} B2B accounts with active pipeline rollups
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={cn(
                "rounded-md p-1.5 transition-colors",
                view === "grid"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              )}
              title="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("table")}
              className={cn(
                "rounded-md p-1.5 transition-colors",
                view === "table"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              )}
              title="Table view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <a
            href="/api/export?entity=companies"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Company
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies, domains, or industries..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All industries</option>
          {INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
        <select
          value={size}
          onChange={(e) => setSize(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All sizes</option>
          {COMPANY_SIZES.map((s) => (
            <option key={s} value={s}>
              {s} employees
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : companies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Building2 className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No companies found
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try adjusting your filters or create a new account.
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => (
            <div
              key={company.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:border-indigo-200 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/companies/${company.id}`}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
                        avatarColor(company.name)
                      )}
                    >
                      {getInitials(company.name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-slate-900 group-hover:text-indigo-600">
                        {company.name}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {company.industry ?? "Uncategorized"}
                      </p>
                    </div>
                  </Link>
                  <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(company);
                        setModalOpen(true);
                      }}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      title="Edit company"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(company)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete company"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  {company.domain && (
                    <span className="inline-flex items-center gap-1">
                      <Globe className="h-3.5 w-3.5 text-slate-400" />
                      {company.domain}
                    </span>
                  )}
                  {company.size && <span>{company.size} employees</span>}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3.5 text-xs">
                <div>
                  <div className="text-[10px] font-medium uppercase text-slate-400">
                    Open Pipeline
                  </div>
                  <div className="mt-0.5 font-bold text-slate-900">
                    {formatCurrency(company.pipelineValue ?? 0, true)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-medium uppercase text-slate-400">
                    Won
                  </div>
                  <div className="mt-0.5 font-bold text-emerald-600">
                    {formatCurrency(company.wonValue ?? 0, true)}
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3 text-slate-500">
                  <span
                    className="inline-flex items-center gap-1"
                    title="Contacts"
                  >
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {company._count?.contacts ?? 0}
                  </span>
                  <span
                    className="inline-flex items-center gap-1"
                    title="Deals"
                  >
                    <Handshake className="h-3.5 w-3.5 text-slate-400" />
                    {company._count?.deals ?? 0}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-4 py-3">Industry</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3 text-center">Contacts</th>
                  <th className="px-4 py-3 text-right">Open Pipeline</th>
                  <th className="px-4 py-3 text-right">Won Revenue</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((company) => (
                  <tr
                    key={company.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-3">
                      <Link
                        href={`/companies/${company.id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {company.name}
                      </Link>
                      {company.domain && (
                        <div className="text-xs text-slate-400">
                          {company.domain}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {company.industry ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {company.size ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold text-slate-700">
                      {company._count?.contacts ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">
                      {formatCurrency(company.pipelineValue ?? 0)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                      {formatCurrency(company.wonValue ?? 0)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(company);
                            setModalOpen(true);
                          }}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(company)}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CompanyModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        company={editing}
        onSaved={loadCompanies}
      />
    </div>
  );
}
