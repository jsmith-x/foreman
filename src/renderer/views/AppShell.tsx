import { ChatPanel } from "@renderer/components/chat/ChatPanel";
import { SagaDetailView } from "@renderer/views/SagaDetailView";
import { useIPC } from "@renderer/hooks/useIPC";
import { useAppStore } from "@renderer/store/app";
import { DesignView } from "./DesignView";
import { KanbanView } from "./KanbanView";
import { SettingsView } from "./SettingsView";

const views = [
  { key: "kanban", label: "Kanban" },
  { key: "design", label: "Design" },
  { key: "settings", label: "Settings" }
] as const;

export function AppShell() {
  useIPC();

  const view = useAppStore((state) => state.view);
  const setView = useAppStore((state) => state.setView);
  const metrics = useAppStore((state) => state.metrics);
  const messages = useAppStore((state) => state.messages);
  const pendingQuestion = useAppStore((state) => state.pendingQuestion);
  const pendingApprovals = useAppStore((state) => state.pendingApprovals);
  const sendMessage = useAppStore((state) => state.sendMessage);
  const grantApproval = useAppStore((state) => state.grantApproval);
  const denyApproval = useAppStore((state) => state.denyApproval);

  return (
    <div className="min-h-screen px-4 py-4 text-slate-100 lg:px-6">
      <div className="grid min-h-[calc(100vh-2rem)] gap-4 xl:grid-cols-[minmax(0,1.8fr)_420px]">
        <div className="space-y-4">
          <header className="panel flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="text-xs uppercase tracking-[0.22em] text-mist">Foreman</div>
              <div className="mt-2 flex items-baseline gap-3">
                <h1 className="text-4xl font-semibold tracking-tight text-white">AI Engineering Harness</h1>
                <span className="chip">Phase 0</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {views.map((item) => (
                <button
                  key={item.key}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    view === item.key
                      ? "bg-signal text-white"
                      : "border border-line/70 bg-night/70 text-mist hover:text-white"
                  }`}
                  onClick={() => setView(item.key)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid gap-3 text-right sm:grid-cols-3">
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-mist">Input Tokens</div>
                <div className="mt-1 text-2xl font-semibold text-white">{metrics.totalTokensIn}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-mist">Output Tokens</div>
                <div className="mt-1 text-2xl font-semibold text-white">{metrics.totalTokensOut}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-mist">Cost</div>
                <div className="mt-1 text-2xl font-semibold text-white">${metrics.costUsd.toFixed(2)}</div>
              </div>
            </div>
          </header>

          {view === "kanban" ? <KanbanView /> : null}
          {view === "design" ? <DesignView /> : null}
          {view === "settings" ? <SettingsView /> : null}

          <SagaDetailView />
        </div>

        <ChatPanel
          messages={messages}
          onDeny={denyApproval}
          onGrant={grantApproval}
          onSend={sendMessage}
          pendingApprovals={pendingApprovals}
          pendingQuestion={pendingQuestion}
        />
      </div>
    </div>
  );
}
