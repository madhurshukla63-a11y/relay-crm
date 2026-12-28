"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Building2,
  Users,
  Handshake,
  CheckSquare,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { formatCurrency, fullName } from "@/lib/utils";
import { StageBadge } from "@/components/ui/badge";

interface SearchResults {
  deals: Array<{
    id: string;
    title: string;
    value: number;
    stage: string;
    company?: { name: string } | null;
  }>;
  contacts: Array<{
    id: string;
    firstName: string;
    lastName: string;
    jobTitle: string | null;
    company?: { name: string } | null;
  }>;
  companies: Array<{
    id: string;
    name: string;
    industry: string | null;
  }>;
  tasks: Array<{
    id: string;
    title: string;
    status: string;
  }>;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return <CommandPaletteDialog onClose={onClose} />;
}

function CommandPaletteDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResults>({
    deals: [],
    contacts: [],
    companies: [],
    tasks: [],
  });

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`
        );
        if (res.ok) {
          setResults(await res.json());
        }
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  const hasResults =
    results.deals.length > 0 ||
    results.contacts.length > 0 ||
    results.companies.length > 0 ||
    results.tasks.length > 0;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-slate-900/40 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-fade-scale-in w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search deals, contacts, companies, or tasks..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {loading && (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-slate-400" />
          )}
          <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
            ESC
          </kbd>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2">
          {!hasResults && !loading && (
            <div className="py-10 text-center text-sm text-slate-500">
              No matching records found for &ldquo;{query}&rdquo;.
            </div>
          )}

          {results.deals.length > 0 && (
            <div className="mb-2">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Deals
              </div>
              {results.deals.map((deal) => (
                <button
                  key={deal.id}
                  onClick={() => navigate(`/pipeline?deal=${deal.id}`)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Handshake className="h-4 w-4 shrink-0 text-indigo-500" />
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-900">
                        {deal.title}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {deal.company?.name ?? "No company"} ·{" "}
                        {formatCurrency(deal.value)}
                      </div>
                    </div>
                  </div>
                  <StageBadge stage={deal.stage} />
                </button>
              ))}
            </div>
          )}

          {results.contacts.length > 0 && (
            <div className="mb-2">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Contacts
              </div>
              {results.contacts.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => navigate(`/contacts/${contact.id}`)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Users className="h-4 w-4 shrink-0 text-sky-500" />
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-900">
                        {fullName(contact.firstName, contact.lastName)}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {[contact.jobTitle, contact.company?.name]
                          .filter(Boolean)
                          .join(" at ") || "Contact"}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
                </button>
              ))}
            </div>
          )}

          {results.companies.length > 0 && (
            <div className="mb-2">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Companies
              </div>
              {results.companies.map((company) => (
                <button
                  key={company.id}
                  onClick={() => navigate(`/companies/${company.id}`)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Building2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-900">
                        {company.name}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {company.industry ?? "Company"}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
                </button>
              ))}
            </div>
          )}

          {results.tasks.length > 0 && (
            <div>
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tasks
              </div>
              {results.tasks.map((task) => (
                <button
                  key={task.id}
                  onClick={() => navigate(`/tasks`)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <CheckSquare className="h-4 w-4 shrink-0 text-amber-500" />
                    <span className="truncate font-medium text-slate-900">
                      {task.title}
                    </span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500">
          <span>Quick jump across your entire CRM</span>
          <span className="flex items-center gap-1">
            Press <kbd className="rounded border border-slate-200 bg-white px-1">Ctrl</kbd>+
            <kbd className="rounded border border-slate-200 bg-white px-1">K</kbd> anytime
          </span>
        </div>
      </div>
    </div>
  );
}
