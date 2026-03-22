import { DesignCanvas } from "@renderer/components/design/DesignCanvas";
import { useAppStore } from "@renderer/store/app";

export function DesignView() {
  const artifacts = useAppStore((state) => state.designArtifacts);

  return (
    <div className="space-y-4">
      <div className="panel p-6">
        <div className="text-xs uppercase tracking-[0.2em] text-mist">Design View</div>
        <h1 className="mt-2 text-3xl font-semibold text-white">Shared Mental Model</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-mist">
          Pencil MCP integration lands later, but the scaffold already reserves the surface where the
          Orchestrator's diagrams, component maps, and architecture snapshots will appear.
        </p>
      </div>
      <DesignCanvas artifacts={artifacts} />
    </div>
  );
}
