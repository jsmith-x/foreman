import type { Saga } from "@shared/types";
import { SagaCard } from "./SagaCard";

export function Column({
  title,
  sagas,
  onSelect
}: {
  title: string;
  sagas: Saga[];
  onSelect: (sagaId: string) => void;
}) {
  return (
    <section className="panel min-h-[280px] p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-mist">{title}</h3>
        <span className="chip">{sagas.length}</span>
      </div>
      <div className="mt-4 space-y-4">
        {sagas.length > 0 ? (
          sagas.map((saga) => <SagaCard key={saga.id} saga={saga} onSelect={onSelect} />)
        ) : (
          <div className="rounded-2xl border border-dashed border-line/60 px-4 py-10 text-center text-sm text-mist/80">
            No strategy cards in this column yet.
          </div>
        )}
      </div>
    </section>
  );
}
