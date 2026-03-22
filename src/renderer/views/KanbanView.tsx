import { Board } from "@renderer/components/kanban/Board";
import { useAppStore } from "@renderer/store/app";

export function KanbanView() {
  const sagas = useAppStore((state) => state.sagas);
  const selectSaga = useAppStore((state) => state.selectSaga);

  return (
    <div className="space-y-4">
      <div className="panel p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-mist">Execution Pipeline</div>
            <h1 className="mt-2 text-3xl font-semibold text-white">Kanban Mission Board</h1>
          </div>
          <div className="max-w-xl text-sm leading-6 text-mist">
            Strategy cards represent Orchestrator-level decomposition. Phase 0 keeps the board synced with
            chat input so the runtime loop can be exercised before task execution exists.
          </div>
        </div>
      </div>
      <Board onSelect={selectSaga} sagas={sagas} />
    </div>
  );
}
