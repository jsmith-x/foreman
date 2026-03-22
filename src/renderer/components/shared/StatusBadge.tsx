import type { SagaStatus, TaskStatus } from "@shared/types";

const tone: Record<SagaStatus | TaskStatus, string> = {
  planning: "bg-signal/15 text-signal border-signal/40",
  executing: "bg-mint/15 text-mint border-mint/40",
  validating: "bg-sky-400/15 text-sky-300 border-sky-400/40",
  complete: "bg-emerald-400/15 text-emerald-300 border-emerald-400/40",
  compensating: "bg-amber-400/15 text-amber-300 border-amber-400/40",
  failed: "bg-alert/15 text-alert border-alert/40",
  needs_input: "bg-orange-300/15 text-orange-200 border-orange-300/40",
  paused: "bg-stone-300/15 text-stone-200 border-stone-300/40",
  pending: "bg-stone-300/15 text-stone-200 border-stone-300/40",
  running: "bg-sky-400/15 text-sky-300 border-sky-400/40",
  passed: "bg-emerald-400/15 text-emerald-300 border-emerald-400/40",
  compensated: "bg-amber-400/15 text-amber-300 border-amber-400/40",
  blocked: "bg-alert/15 text-alert border-alert/40"
};

export function StatusBadge({ status }: { status: SagaStatus | TaskStatus }) {
  return (
    <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${tone[status]}`}>
      {status.replace("_", " ")}
    </span>
  );
}
