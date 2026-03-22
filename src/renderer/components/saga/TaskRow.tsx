import type { Task } from "@shared/types";
import { StatusBadge } from "@renderer/components/shared/StatusBadge";

export function TaskRow({ task }: { task: Task }) {
  return (
    <div className="rounded-2xl border border-line/60 bg-night/80 px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-mist">{task.actionType}</div>
          <div className="mt-1 text-sm font-semibold text-white">{task.instruction}</div>
          <div className="mt-2 text-sm text-mist">{task.expectedOutcome}</div>
        </div>
        <StatusBadge status={task.status} />
      </div>
    </div>
  );
}
