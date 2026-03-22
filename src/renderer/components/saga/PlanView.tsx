import type { AcceptanceCriterion } from "@shared/types";

export function PlanView({ criteria }: { criteria: AcceptanceCriterion[] }) {
  return (
    <div className="space-y-3">
      {criteria.map((criterion) => (
        <div key={criterion.description} className="rounded-2xl border border-line/60 bg-night/80 px-4 py-3">
          <div className="text-sm font-semibold text-white">{criterion.description}</div>
          <div className="mt-2 text-sm text-mist">{criterion.verification}</div>
        </div>
      ))}
    </div>
  );
}
