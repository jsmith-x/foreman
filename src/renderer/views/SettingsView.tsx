import { BudgetTab } from "@renderer/components/settings/BudgetTab";
import { MCPTab } from "@renderer/components/settings/MCPTab";
import { ProfileTab } from "@renderer/components/settings/ProfileTab";
import { ProviderTab } from "@renderer/components/settings/ProviderTab";
import { useAppStore } from "@renderer/store/app";

export function SettingsView() {
  const activeProfile = useAppStore((state) => state.activeProfile);
  const providerStatus = useAppStore((state) => state.providerStatus);
  const dryRunGlobal = useAppStore((state) => state.dryRunGlobal);
  const toggleDryRun = useAppStore((state) => state.toggleDryRun);

  return (
    <div className="space-y-4">
      <div className="panel flex flex-wrap items-end justify-between gap-4 p-6">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-mist">Settings</div>
          <h1 className="mt-2 text-3xl font-semibold text-white">Runtime Configuration</h1>
        </div>
        <button
          className="rounded-full border border-line/70 bg-night/80 px-4 py-2 text-sm font-semibold text-white"
          onClick={() => toggleDryRun()}
          type="button"
        >
          Dry run: {dryRunGlobal ? "on" : "off"}
        </button>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ProviderTab providers={providerStatus} />
        <BudgetTab profile={activeProfile} />
        <MCPTab profile={activeProfile} />
        <ProfileTab profile={activeProfile} />
      </div>
    </div>
  );
}
