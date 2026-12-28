"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Mail,
  Phone,
  Pencil,
  Trash2,
  Loader2,
  Building2,
  Upload,
  Download,
  Send,
} from "lucide-react";
import { CONTACT_SOURCES, CONTACT_STATUSES } from "@/lib/constants";
import { avatarColor, cn, fullName, getInitials } from "@/lib/utils";
import type { ContactSummary } from "@/lib/types";
import { ContactStatusBadge } from "@/components/ui/badge";
import { ContactModal } from "@/components/modals/contact-modal";
import { CsvImportModal } from "@/components/modals/csv-import-modal";
import { EmailComposerModal } from "@/components/modals/email-composer-modal";
import { useToast } from "@/components/ui/toast";

export default function ContactsPage() {
  const { toast } = useToast();
  const [contacts, setContacts] = useState<ContactSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [emailContact, setEmailContact] = useState<ContactSummary | null>(null);
  const [editing, setEditing] = useState<ContactSummary | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const loadContacts = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (source) params.set("source", source);
    try {
      const res = await fetch(`/api/contacts?${params.toString()}`);
      if (res.ok) setContacts(await res.json());
    } finally {
      setLoading(false);
    }
  }, [search, status, source]);

  useEffect(() => {
    const t = window.setTimeout(loadContacts, 150);
    return () => window.clearTimeout(t);
  }, [loadContacts]);

  const handleDelete = async (contact: ContactSummary) => {
    const name = fullName(contact.firstName, contact.lastName);
    if (!window.confirm(`Delete contact "${name}"?`)) return;
    const res = await fetch(`/api/contacts/${contact.id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Contact deleted");
      setSelectedIds((prev) => prev.filter((id) => id !== contact.id));
      loadContacts();
    } else {
      toast("Failed to delete contact", "error");
    }
  };

  const toggleAll = () => {
    if (selectedIds.length === contacts.length) setSelectedIds([]);
    else setSelectedIds(contacts.map((c) => c.id));
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkStatus = async (newStatus: string) => {
    if (!newStatus || selectedIds.length === 0) return;
    const res = await fetch("/api/contacts/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, action: "status", status: newStatus }),
    });
    if (res.ok) {
      toast(`Updated ${selectedIds.length} contacts`);
      setSelectedIds([]);
      loadContacts();
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected contacts?`)) return;
    const res = await fetch("/api/contacts/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, action: "delete" }),
    });
    if (res.ok) {
      toast(`Deleted ${selectedIds.length} contacts`);
      setSelectedIds([]);
      loadContacts();
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Contacts
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {contacts.length} stakeholders, leads, and customer champions
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/export?entity=contacts"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, title, or company..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All statuses</option>
          {CONTACT_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All sources</option>
          {CONTACT_SOURCES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Bulk action bar */}
      {selectedIds.length > 0 && (
        <div className="animate-fade-scale-in flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs">
          <span className="font-semibold text-indigo-800">
            {selectedIds.length} contact{selectedIds.length === 1 ? "" : "s"} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <select
              defaultValue=""
              onChange={(e) => {
                handleBulkStatus(e.target.value);
                e.target.value = "";
              }}
              className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="">Change status...</option>
              {CONTACT_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  Mark as {s.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleBulkDelete}
              className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
            >
              Delete Selected
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-2 py-1 font-medium text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={contacts.length > 0 && selectedIds.length === contacts.length}
                      onChange={toggleAll}
                      className="rounded border-slate-300 text-indigo-600"
                      aria-label="Select all contacts"
                    />
                  </th>
                  <th className="px-3 py-3">Name</th>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Contact Info</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Tags</th>
                  <th className="px-4 py-3 text-center">Deals</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {contacts.map((contact) => {
                  const name = fullName(contact.firstName, contact.lastName);
                  const checked = selectedIds.includes(contact.id);
                  return (
                    <tr
                      key={contact.id}
                      className={cn(
                        "group transition-colors hover:bg-slate-50/70",
                        checked && "bg-indigo-50/40"
                      )}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOne(contact.id)}
                          className="rounded border-slate-300 text-indigo-600"
                          aria-label={`Select ${name}`}
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Link
                          href={`/contacts/${contact.id}`}
                          className="flex items-center gap-3"
                        >
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                              avatarColor(name)
                            )}
                          >
                            {getInitials(name)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 group-hover:text-indigo-600">
                              {name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {contact.jobTitle ?? "—"}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {contact.company ? (
                          <Link
                            href={`/companies/${contact.company.id}`}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-indigo-600"
                          >
                            <Building2 className="h-3.5 w-3.5 text-slate-400" />
                            {contact.company.name}
                          </Link>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div className="space-y-0.5">
                          {contact.email && (
                            <div className="flex items-center gap-1.5">
                              <Mail className="h-3 w-3 text-slate-400" />
                              <span className="truncate">{contact.email}</span>
                            </div>
                          )}
                          {contact.phone && (
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <Phone className="h-3 w-3 text-slate-400" />
                              {contact.phone}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <ContactStatusBadge status={contact.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {contact.tags
                            ?.split(",")
                            .map((t) => t.trim())
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                              >
                                {tag}
                              </span>
                            ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold text-slate-700">
                          {contact._count?.deals ?? 0}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEmailContact(contact)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                            title="Compose & log email"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(contact);
                              setModalOpen(true);
                            }}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            title="Edit contact"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(contact)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete contact"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {contacts.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-14 text-center text-sm text-slate-500"
                    >
                      No contacts found. Add a contact or import a CSV.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ContactModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        contact={editing}
        onSaved={loadContacts}
      />

      <CsvImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={loadContacts}
      />

      <EmailComposerModal
        open={Boolean(emailContact)}
        onClose={() => setEmailContact(null)}
        context={
          emailContact
            ? {
                toEmail: emailContact.email,
                firstName: emailContact.firstName,
                lastName: emailContact.lastName,
                companyName: emailContact.company?.name,
                contactId: emailContact.id,
                companyId: emailContact.companyId,
              }
            : undefined
        }
        onLogged={loadContacts}
      />
    </div>
  );
}
