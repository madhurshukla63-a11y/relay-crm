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

      {/* Sidebar — Vibrant Mint-Emerald in Light Mode, Deep Forest-Emerald in Dark Mode */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-hidden border-r border-emerald-200/80 bg-gradient-to-b from-[#e1f6ec] via-[#eefaf4] to-[#cdeee0] text-[#0b2a1f] shadow-[4px_0_24px_rgba(16,185,129,0.08)] transition-all duration-300 dark:border-emerald-950/60 dark:from-[#0b1914] dark:via-[#0e231c] dark:to-[#082d22] dark:text-white dark:shadow-[4px_0_28px_rgba(5,24,18,0.28)] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Subtle ambient mint glow */}
        <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-emerald-400/25 blur-3xl dark:bg-emerald-400/15" />
        <div className="pointer-events-none absolute -bottom-20 -right-12 h-52 w-52 rounded-full bg-teal-400/20 blur-3xl dark:bg-teal-400/15" />

        {/* Brand */}
        <div className="relative z-10 flex h-16 items-center justify-between border-b border-emerald-900/10 px-5 dark:border-white/10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-[0_6px_18px_rgba(16,185,129,0.35)] dark:from-emerald-400 dark:to-teal-300 dark:text-[#062218]">
              <Zap className="h-4.5 w-4.5" strokeWidth={2.6} />
            </div>
            <div>
              <div className="text-sm font-bold leading-none tracking-tight text-[#082419] dark:text-white">
                Relay CRM
              </div>
              <div className="mt-1 text-[10px] font-medium text-emerald-800/70 dark:text-emerald-200/65">
                Revenue Operations
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-1">
            <RemindersBell />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-md p-1 text-emerald-800/70 hover:bg-emerald-900/10 dark:text-emerald-100/60 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search + Quick Create */}
        <div className="relative z-10 space-y-2.5 px-3 pt-4">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex w-full items-center justify-between rounded-xl border border-emerald-900/10 bg-white/80 px-3 py-2 text-xs text-emerald-900/70 shadow-xs backdrop-blur-sm transition-all hover:border-emerald-400/50 hover:bg-white hover:text-[#082419] dark:border-white/10 dark:bg-white/[0.07] dark:text-emerald-100/75 dark:hover:border-emerald-400/30 dark:hover:bg-white/[0.12] dark:hover:text-white"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300/80" />
              Search CRM...
            </span>
            <kbd className="rounded-md border border-emerald-900/10 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800/70 dark:border-white/15 dark:bg-black/20 dark:text-emerald-200/70">
              ⌘K
            </kbd>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setCreateMenuOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-3.5 py-2.5 text-xs font-bold text-white shadow-[0_6px_18px_rgba(16,185,129,0.28)] transition-all hover:brightness-105 dark:from-emerald-500 dark:to-teal-400 dark:text-[#052117]"
            >
              <span className="flex items-center gap-1.5">
                <Plus className="h-4 w-4" strokeWidth={2.5} />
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
                <div className="animate-fade-scale-in absolute left-0 right-0 top-11 z-20 rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl">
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
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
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
        <nav className="relative z-10 mt-5 flex-1 space-y-5 overflow-y-auto px-3 pb-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-900/50 dark:text-emerald-200/45">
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
                      "group flex items-center justify-between rounded-xl px-2.5 py-2 text-sm font-medium transition-all",
                      active
                        ? "bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-[0_6px_16px_rgba(16,185,129,0.28)] dark:from-emerald-500/25 dark:to-teal-500/20 dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] dark:ring-1 dark:ring-emerald-400/35"
                        : "text-emerald-950/75 hover:bg-emerald-900/[0.06] hover:text-[#062218] dark:text-emerald-50/70 dark:hover:bg-white/[0.07] dark:hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0 transition-colors",
                          active
                            ? "text-white dark:text-emerald-300"
                            : "text-emerald-700/70 group-hover:text-emerald-800 dark:text-emerald-200/50 dark:group-hover:text-emerald-200"
                        )}
                      />
                      {item.label}
                    </span>
                    {badgeValue > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums",
                          isAlert
                            ? "bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.35)]"
                            : active
                            ? "bg-white/25 text-white dark:bg-emerald-400/25 dark:text-emerald-200"
                            : "bg-emerald-900/10 text-emerald-900/80 dark:bg-white/10 dark:text-emerald-100/80"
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
        <div className="relative z-10 border-t border-emerald-900/10 p-3 dark:border-white/10">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-900/10 bg-white/75 px-2.5 py-2 shadow-xs backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.07]">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-xs font-bold text-white shadow-sm dark:from-emerald-400 dark:to-teal-300 dark:text-[#052117]">
                {userEmail ? getInitials(userEmail.split("@")[0].replace(/[._-]/g, " ")) : "U"}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[#082419] dark:text-white">
                  {userEmail ? userEmail.split("@")[0] : "Signed in"}
                </div>
                <div className="truncate text-[10px] text-emerald-800/65 dark:text-emerald-200/60">
                  {userEmail ?? "Relay CRM"}
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-lg p-1.5 text-emerald-800/75 transition-colors hover:bg-emerald-100 hover:text-emerald-950 dark:text-emerald-100/70 dark:hover:bg-white/15 dark:hover:text-white"
                title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                aria-label="Toggle color theme"
              >
                {theme === "dark" ? (
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
              </button>
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="rounded-lg p-1.5 text-emerald-800/75 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-emerald-100/70 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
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
