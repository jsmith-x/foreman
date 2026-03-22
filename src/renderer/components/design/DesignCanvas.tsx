import type { DesignArtifact } from "@shared/types";

export function DesignCanvas({ artifacts }: { artifacts: DesignArtifact[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {artifacts.map((artifact) => (
        <article key={artifact.id} className="panel-soft p-5">
          <div className="text-xs uppercase tracking-[0.18em] text-mist">{artifact.kind}</div>
          <h3 className="mt-2 text-xl font-semibold text-white">{artifact.title}</h3>
          <p className="mt-3 text-sm leading-6 text-mist">{artifact.body}</p>
        </article>
      ))}
    </div>
  );
}
