import type { ConfigProfile } from "@shared/types";

export function ProfileTab({ profile }: { profile: ConfigProfile }) {
  return (
    <div className="panel-soft p-5">
      <div className="text-xs uppercase tracking-[0.18em] text-mist">Active Profile</div>
      <h3 className="mt-2 text-2xl font-semibold text-white">{profile.name}</h3>
      <div className="mt-4 grid gap-3">
        <div className="rounded-2xl border border-line/60 bg-night/70 p-4 text-sm text-mist">
          <span className="font-semibold text-white">Orchestrator:</span> {profile.orchestratorModel}
        </div>
        <div className="rounded-2xl border border-line/60 bg-night/70 p-4 text-sm text-mist">
          <span className="font-semibold text-white">Planner:</span> {profile.plannerModel}
        </div>
        <div className="rounded-2xl border border-line/60 bg-night/70 p-4 text-sm text-mist">
          <span className="font-semibold text-white">Executor:</span> {profile.executorModel}
        </div>
      </div>
    </div>
  );
}
