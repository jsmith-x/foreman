import type { ProviderStatus } from "@shared/types";

export function ProviderTab({ providers }: { providers: ProviderStatus[] }) {
  return (
    <div className="panel-soft p-5">
      <div className="text-xs uppercase tracking-[0.18em] text-mist">Providers</div>
      <div className="mt-4 space-y-3">
        {providers.map((provider) => (
          <div key={provider.id} className="flex items-center justify-between rounded-2xl border border-line/60 bg-night/70 px-4 py-3">
            <div>
              <div className="font-semibold text-white">{provider.label}</div>
              <div className="text-xs uppercase tracking-[0.16em] text-mist">{provider.envVar}</div>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${
                provider.available ? "bg-mint/15 text-mint" : "bg-alert/15 text-alert"
              }`}
            >
              {provider.available ? "configured" : "missing"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
