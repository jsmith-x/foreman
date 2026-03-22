import type { PendingApproval } from "@shared/types";

export function ApprovalRequest({
  approval,
  onGrant,
  onDeny
}: {
  approval: PendingApproval;
  onGrant: (taskId: string) => void;
  onDeny: (taskId: string) => void;
}) {
  return (
    <div className="rounded-3xl border border-alert/40 bg-alert/10 p-4">
      <div className="text-sm font-semibold uppercase tracking-[0.18em] text-alert">Approval Required</div>
      <p className="mt-2 text-sm leading-6 text-slate-100">{approval.description}</p>
      <div className="mt-4 flex gap-3">
        <button
          className="rounded-full bg-mint px-4 py-2 text-sm font-semibold text-ink"
          onClick={() => onGrant(approval.taskId)}
          type="button"
        >
          Approve
        </button>
        <button
          className="rounded-full border border-alert/60 px-4 py-2 text-sm font-semibold text-alert"
          onClick={() => onDeny(approval.taskId)}
          type="button"
        >
          Deny
        </button>
      </div>
    </div>
  );
}
