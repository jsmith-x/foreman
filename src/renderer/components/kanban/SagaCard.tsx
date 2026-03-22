import type { Saga } from "@shared/types";
import { StatusBadge } from "@renderer/components/shared/StatusBadge";

export function SagaCard({
  saga,
  onSelect
}: {
  saga: Saga;
  onSelect: (sagaId: string) => void;
}) {
  return (
    <button
      className="panel-soft w-full text-left transition hover:-translate-y-0.5 hover:border-signal/50"
      onClick={() => onSelect(saga.id)}
      type="button"
    >
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="space-y-3">
          <div className="text-sm uppercase tracking-[0.18em] text-mist/80">{saga.branchName}</div>
          <div className="text-lg font-semibold text-white">{saga.strategyName}</div>
          <p className="text-sm leading-6 text-mist">{saga.summary}</p>
        </div>
        <StatusBadge status={saga.status} />
      </div>
    </button>
  );
}
