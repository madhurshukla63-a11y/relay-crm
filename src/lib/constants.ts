export const DEAL_STAGES = [
  {
    id: "LEAD",
    label: "Lead",
    probability: 15,
    color: "#64748b",
    bg: "bg-slate-100",
    text: "text-slate-700",
    ring: "ring-slate-200",
    dot: "bg-slate-400",
    headerBorder: "border-t-slate-400",
  },
  {
    id: "QUALIFIED",
    label: "Qualified",
    probability: 35,
    color: "#2563eb",
    bg: "bg-blue-50",
    text: "text-blue-700",
    ring: "ring-blue-200",
    dot: "bg-blue-500",
    headerBorder: "border-t-blue-500",
  },
  {
    id: "PROPOSAL",
    label: "Proposal",
    probability: 60,
    color: "#d97706",
    bg: "bg-amber-50",
    text: "text-amber-700",
    ring: "ring-amber-200",
    dot: "bg-amber-500",
    headerBorder: "border-t-amber-500",
  },
  {
    id: "NEGOTIATION",
    label: "Negotiation",
    probability: 80,
    color: "#7c3aed",
    bg: "bg-violet-50",
    text: "text-violet-700",
    ring: "ring-violet-200",
    dot: "bg-violet-500",
    headerBorder: "border-t-violet-500",
  },
  {
    id: "WON",
    label: "Closed Won",
    probability: 100,
    color: "#059669",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    ring: "ring-emerald-200",
    dot: "bg-emerald-500",
    headerBorder: "border-t-emerald-500",
  },
  {
    id: "LOST",
    label: "Closed Lost",
    probability: 0,
    color: "#e11d48",
    bg: "bg-rose-50",
    text: "text-rose-700",
    ring: "ring-rose-200",
    dot: "bg-rose-500",
    headerBorder: "border-t-rose-500",
  },
] as const;

export type DealStageId = (typeof DEAL_STAGES)[number]["id"];

export const STAGE_MAP = Object.fromEntries(
  DEAL_STAGES.map((s) => [s.id, s])
) as Record<DealStageId, (typeof DEAL_STAGES)[number]>;

export const CONTACT_STATUSES = [
  { id: "LEAD", label: "Lead", bg: "bg-slate-100", text: "text-slate-700" },
  { id: "ACTIVE", label: "Active", bg: "bg-blue-50", text: "text-blue-700" },
  { id: "CUSTOMER", label: "Customer", bg: "bg-emerald-50", text: "text-emerald-700" },
  { id: "INACTIVE", label: "Inactive", bg: "bg-zinc-100", text: "text-zinc-500" },
] as const;

export type ContactStatusId = (typeof CONTACT_STATUSES)[number]["id"];

export const CONTACT_SOURCES = [
  { id: "INBOUND", label: "Inbound" },
  { id: "OUTBOUND", label: "Outbound" },
  { id: "REFERRAL", label: "Referral" },
  { id: "EVENT", label: "Event" },
  { id: "PARTNER", label: "Partner" },
] as const;

export const PRIORITIES = [
  {
    id: "LOW",
    label: "Low",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
    cardBorder: "border-l-emerald-500",
    cardBg: "bg-emerald-50/35",
  },
  {
    id: "MEDIUM",
    label: "Medium",
    bg: "bg-yellow-50",
    text: "text-yellow-800",
    dot: "bg-yellow-500",
    cardBorder: "border-l-yellow-400",
    cardBg: "bg-yellow-50/45",
  },
  {
    id: "HIGH",
    label: "High",
    bg: "bg-rose-50",
    text: "text-rose-700",
    dot: "bg-rose-500",
    cardBorder: "border-l-rose-500",
    cardBg: "bg-rose-50/40",
  },
] as const;

export const PRIORITY_MAP = Object.fromEntries(
  PRIORITIES.map((p) => [p.id, p])
) as Record<(typeof PRIORITIES)[number]["id"], (typeof PRIORITIES)[number]>;

export const TASK_TYPES = [
  { id: "CALL", label: "Call", bg: "bg-sky-50", text: "text-sky-700" },
  { id: "EMAIL", label: "Email", bg: "bg-indigo-50", text: "text-indigo-700" },
  { id: "MEETING", label: "Meeting", bg: "bg-violet-50", text: "text-violet-700" },
  { id: "DEMO", label: "Demo", bg: "bg-amber-50", text: "text-amber-700" },
  { id: "FOLLOW_UP", label: "Follow-up", bg: "bg-emerald-50", text: "text-emerald-700" },
  { id: "TODO", label: "To-do", bg: "bg-slate-100", text: "text-slate-700" },
] as const;

export const TASK_TYPE_MAP = Object.fromEntries(
  TASK_TYPES.map((t) => [t.id, t])
) as Record<(typeof TASK_TYPES)[number]["id"], (typeof TASK_TYPES)[number]>;

export const ACTIVITY_TYPES = [
  { id: "NOTE", label: "Note", bg: "bg-amber-50", text: "text-amber-700" },
  { id: "CALL", label: "Call", bg: "bg-sky-50", text: "text-sky-700" },
  { id: "EMAIL", label: "Email", bg: "bg-indigo-50", text: "text-indigo-700" },
  { id: "MEETING", label: "Meeting", bg: "bg-violet-50", text: "text-violet-700" },
  { id: "STAGE_CHANGE", label: "Stage Change", bg: "bg-blue-50", text: "text-blue-700" },
  { id: "DEAL_CREATED", label: "Deal Created", bg: "bg-emerald-50", text: "text-emerald-700" },
  { id: "TASK_COMPLETED", label: "Task Completed", bg: "bg-teal-50", text: "text-teal-700" },
] as const;

export const LOGGABLE_ACTIVITY_TYPES = [
  { id: "NOTE", label: "Note" },
  { id: "CALL", label: "Call" },
  { id: "EMAIL", label: "Email" },
  { id: "MEETING", label: "Meeting" },
] as const;

export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"] as const;

export const INDUSTRIES = [
  "SaaS & Cloud",
  "Fintech",
  "Cybersecurity",
  "Healthcare Tech",
  "Logistics & Supply Chain",
  "Developer Tools",
  "E-commerce",
  "Manufacturing",
  "AI & Data",
  "Clean Energy",
] as const;

export const SALES_OWNERS = [
  "Alex Morgan",
  "Priya Nair",
  "Jordan Ellis",
  "Samira Patel",
] as const;

export const TEMPLATE_CATEGORIES = [
  { id: "OUTREACH", label: "Outreach", bg: "bg-sky-50 dark:bg-sky-500/15", text: "text-sky-700 dark:text-sky-300" },
  { id: "FOLLOW_UP", label: "Follow-up", bg: "bg-indigo-50 dark:bg-indigo-500/15", text: "text-indigo-700 dark:text-indigo-300" },
  { id: "PROPOSAL", label: "Proposal", bg: "bg-amber-50 dark:bg-amber-500/15", text: "text-amber-700 dark:text-amber-300" },
  { id: "CLOSING", label: "Closing", bg: "bg-violet-50 dark:bg-violet-500/15", text: "text-violet-700 dark:text-violet-300" },
  { id: "ONBOARDING", label: "Onboarding", bg: "bg-emerald-50 dark:bg-emerald-500/15", text: "text-emerald-700 dark:text-emerald-300" },
] as const;

export const LOST_REASONS = [
  "Price / Budget",
  "Budget frozen",
  "Chose competitor",
  "Built in-house",
  "No decision / Timing",
  "Missing feature",
] as const;

export const MERGE_VARIABLES = [
  { key: "{{firstName}}", label: "First name" },
  { key: "{{lastName}}", label: "Last name" },
  { key: "{{company}}", label: "Company" },
  { key: "{{dealTitle}}", label: "Deal title" },
  { key: "{{dealValue}}", label: "Deal value" },
  { key: "{{owner}}", label: "Owner" },
] as const;

export const REP_QUOTAS: Record<string, number> = {
  "Alex Morgan": 180000,
  "Priya Nair": 140000,
  "Jordan Ellis": 110000,
  "Samira Patel": 90000,
};
