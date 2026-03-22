import type { Task } from "@shared/types";
import { TaskRow } from "./TaskRow";

export function TaskList({ tasks }: { tasks: Task[] }) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line/60 px-4 py-8 text-sm text-mist">
        Planner tasks will appear here once the agent core is implemented.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} />
      ))}
    </div>
  );
}
