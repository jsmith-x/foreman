import { AgentTimeline } from "@renderer/components/saga/AgentTimeline";
import { PlanView } from "@renderer/components/saga/PlanView";
import { TaskList } from "@renderer/components/saga/TaskList";
import { StatusBadge } from "@renderer/components/shared/StatusBadge";
import { useSagaDetail } from "@renderer/hooks/useSagaDetail";

export function SagaDetailView() {
  const detail = useSagaDetail();

  if (!detail) {
    return (
      <div className="panel p-6 text-sm leading-6 text-mist">
        Select a strategy card to inspect its plan, task queue, and execution timeline.
      </div>
    );
  }

  return (
    <section className="panel space-y-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-mist">{detail.saga.branchName}</div>
          <h2 className="mt-2 text-2xl font-semibold text-white">{detail.saga.strategyName}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-mist">{detail.saga.summary}</p>
        </div>
        <StatusBadge status={detail.saga.status} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.1fr_1.4fr]">
        <div className="space-y-4">
          <PlanView criteria={detail.saga.acceptanceCriteria} />
          <AgentTimeline />
        </div>
        <TaskList tasks={detail.tasks} />
      </div>
    </section>
  );
}
