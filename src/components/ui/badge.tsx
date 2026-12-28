import { cn } from "@/lib/utils";
import {
  CONTACT_STATUSES,
  PRIORITY_MAP,
  STAGE_MAP,
  TASK_TYPE_MAP,
  type DealStageId,
} from "@/lib/constants";

export function StageBadge({ stage }: { stage: string }) {
  const meta = STAGE_MAP[stage as DealStageId];
  if (!meta) return <span className="text-xs text-slate-500">{stage}</span>;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        meta.bg,
        meta.text
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const meta = PRIORITY_MAP[priority as keyof typeof PRIORITY_MAP];
  if (!meta) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
        meta.bg,
        meta.text
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function ContactStatusBadge({ status }: { status: string }) {
  const meta = CONTACT_STATUSES.find((s) => s.id === status);
  if (!meta) return <span className="text-xs text-slate-500">{status}</span>;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        meta.bg,
        meta.text
      )}
    >
      {meta.label}
    </span>
  );
}

export function TaskTypeBadge({ type }: { type: string }) {
  const meta = TASK_TYPE_MAP[type as keyof typeof TASK_TYPE_MAP];
  if (!meta) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium",
        meta.bg,
        meta.text
      )}
    >
      {meta.label}
    </span>
  );
}
