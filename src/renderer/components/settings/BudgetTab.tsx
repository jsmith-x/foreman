import type { ConfigProfile } from "@shared/types";

export function BudgetTab({ profile }: { profile: ConfigProfile }) {
  return (
    <div className="panel-soft p-5">
      <div className="text-xs uppercase tracking-[0.18em] text-mist">Budgets</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line/60 bg-night/70 p-4">
          <div className="text-xs uppercase tracking-[0.16em] text-mist">Executor retries</div>
          <div className="mt-2 text-3xl font-semibold text-white">{profile.executorRetryLimit}</div>
        </div>
        <div className="rounded-2xl border border-line/60 bg-night/70 p-4">
          <div className="text-xs uppercase tracking-[0.16em] text-mist">Planner retries</div>
          <div className="mt-2 text-3xl font-semibold text-white">{profile.plannerRetryLimit}</div>
        </div>
      </div>
    </div>
  );
}
