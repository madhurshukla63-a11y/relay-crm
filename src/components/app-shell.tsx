"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  Activity,
  Kanban,
  Users,
  Building2,
  CheckSquare,
  Mail,
  Settings,
  Search,
  Menu,
  X,
  Zap,
  Plus,
  Moon,
  Sun,
  ChevronDown,
  Handshake,
  LogOut,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { CommandPalette } from "@/components/command-palette";
import { RemindersBell } from "@/components/reminders-bell";
import { useTheme } from "@/components/theme-provider";
import { DealModal } from "@/components/modals/deal-modal";
import { ContactModal } from "@/components/modals/contact-modal";
import { CompanyModal } from "@/components/modals/company-modal";
import { TaskModal } from "@/components/modals/task-modal";
import { EmailComposerModal } from "@/components/modals/email-composer-modal";

interface SidebarStats {
  openDeals: number;
  overdueTasks: number;
  contacts: number;
  companies: number;
  templates: number;
}

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/activities", label: "Activity Feed", icon: Activity },
    ],
  },
  {
    label: "Sales",
    items: [
      { href: "/pipeline", label: "Pipeline", icon: Kanban, badgeKey: "openDeals" as const },
      { href: "/contacts", label: "Contacts", icon: Users },
      { href: "/companies", label: "Companies", icon: Building2 },
      { href: "/tasks", label: "Tasks", icon: CheckSquare, badgeKey: "overdueTasks" as const, alert: true },
    ],
  },
  {
    label: "Engage",
    items: [
      { href: "/emails", label: "Email Templates", icon: Mail },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [stats, setStats] = useState<SidebarStats | null>(null);

  const [quickDeal, setQuickDeal] = useState(false);
  const [quickContact, setQuickContact] = useState(false);
  const [quickCompany, setQuickCompany] = useState(false);
  const [quickTask, setQuickTask] = useState(false);
  const [quickEmail, setQuickEmail] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const isAuthPage =
    pathname.startsWith("/login") || pathname.startsWith("/auth");

  const loadStats = () => {
    fetch("/api/sidebar-stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setStats(d);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (isAuthPage) return;
    loadStats();
    const supabase = createClient();
    supabase.auth
      .getUser()
      .then(({ data }) => {
        setUserEmail(data.user?.email ?? null);
      })
      .catch(() => {});
  }, [pathname, isAuthPage]);

  useEffect(() => {
    if (isAuthPage) return;
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isAuthPage]);

  if (isAuthPage) {
    return <>{children}</>;
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const refreshCurrent = () => {
    loadStats();
    router.refresh();
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand */}
        <div className="flex h-15 items-center justify-between border-b border-slate-100 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <Zap className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <div>
              <div className="text-sm font-bold leading-none tracking-tight text-slate-900">
                Relay CRM
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-slate-400">
                Revenue Operations
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-1">
            <RemindersBell />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search + Quick Create */}
        <div className="space-y-2 px-3 pt-4">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-700"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              Search CRM...
            </span>
            <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              ⌘K
            </kbd>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setCreateMenuOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              <span className="flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                Quick Create
              </span>
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", createMenuOpen && "rotate-180")} />
            </button>
            {createMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setCreateMenuOpen(false)}
                />
                <div className="animate-fade-scale-in absolute left-0 right-0 top-10 z-20 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {[
                    { label: "New Deal", icon: Handshake, action: () => setQuickDeal(true) },
                    { label: "New Contact", icon: Users, action: () => setQuickContact(true) },
                    { label: "New Company", icon: Building2, action: () => setQuickCompany(true) },
                    { label: "New Task", icon: CheckSquare, action: () => setQuickTask(true) },
                    { label: "Compose Email", icon: Mail, action: () => setQuickEmail(true) },
                  ].map(({ label, icon: Icon, action }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setCreateMenuOpen(false);
                        action();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-indigo-600"
                    >
                      <Icon className="h-3.5 w-3.5 text-slate-400" />
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Grouped Navigation */}
        <nav className="mt-4 flex-1 space-y-5 overflow-y-auto px-3 pb-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-0.5">
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group.label}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                const badgeValue =
                  "badgeKey" in item && item.badgeKey && stats
                    ? stats[item.badgeKey]
                    : 0;
                const isAlert = "alert" in item && item.alert;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-indigo-600" : "text-slate-400"
                        )}
                      />
                      {item.label}
                    </span>
                    {badgeValue > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                          isAlert
                            ? "bg-rose-500 text-white"
                            : active
                            ? "bg-indigo-600/15 text-indigo-700"
                            : "bg-slate-100 text-slate-600"
                        )}
                      >
                        {badgeValue}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer: User + Theme Toggle + Sign Out */}
        <div className="border-t border-slate-100 p-3">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-semibold text-white">
                {userEmail ? getInitials(userEmail.split("@")[0].replace(/[._-]/g, " ")) : "U"}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-slate-900">
                  {userEmail ? userEmail.split("@")[0] : "Signed in"}
                </div>
                <div className="truncate text-[10px] text-slate-500">
                  {userEmail ?? "Relay CRM"}
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-slate-700"
                title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                aria-label="Toggle color theme"
              >
                {theme === "dark" ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
              </button>
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold text-slate-900">Relay CRM</span>
          <div className="flex items-center gap-1">
            <RemindersBell compact />
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              aria-label="Open search"
            >
              <Search className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />

      {/* Global Quick Create Modals */}
      <DealModal open={quickDeal} onClose={() => setQuickDeal(false)} onSaved={refreshCurrent} />
      <ContactModal open={quickContact} onClose={() => setQuickContact(false)} onSaved={refreshCurrent} />
      <CompanyModal open={quickCompany} onClose={() => setQuickCompany(false)} onSaved={refreshCurrent} />
      <TaskModal open={quickTask} onClose={() => setQuickTask(false)} onSaved={refreshCurrent} />
      <EmailComposerModal open={quickEmail} onClose={() => setQuickEmail(false)} onLogged={refreshCurrent} />
    </div>
  );
}
