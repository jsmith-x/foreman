import { useState } from "react";
import type { PendingApproval, PendingQuestion } from "@shared/types";
import { ApprovalRequest } from "./ApprovalRequest";
import { MessageList } from "./MessageList";

export function ChatPanel({
  messages,
  pendingQuestion,
  pendingApprovals,
  onSend,
  onGrant,
  onDeny
}: {
  messages: Parameters<typeof MessageList>[0]["messages"];
  pendingQuestion: PendingQuestion | null;
  pendingApprovals: PendingApproval[];
  onSend: (message: string) => void;
  onGrant: (taskId: string) => void;
  onDeny: (taskId: string) => void;
}) {
  const [value, setValue] = useState("");

  return (
    <aside className="panel flex h-full flex-col p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm uppercase tracking-[0.2em] text-mist">Orchestrator Chat</div>
          <h2 className="mt-1 text-2xl font-semibold text-white">Mission Control</h2>
        </div>
        <span className="chip">{pendingApprovals.length} approvals</span>
      </div>

      {pendingQuestion ? (
        <div className="mt-4 rounded-3xl border border-signal/40 bg-signal/10 p-4 text-sm leading-6 text-slate-100">
          <div className="text-xs uppercase tracking-[0.18em] text-signal">Pending Question</div>
          <div className="mt-2">{pendingQuestion.text}</div>
        </div>
      ) : null}

      {pendingApprovals.length > 0 ? (
        <div className="mt-4 space-y-3">
          {pendingApprovals.map((approval) => (
            <ApprovalRequest
              key={approval.taskId}
              approval={approval}
              onGrant={onGrant}
              onDeny={onDeny}
            />
          ))}
        </div>
      ) : null}

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
        <MessageList messages={messages} />
      </div>

      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();

          if (!value.trim()) {
            return;
          }

          onSend(value.trim());
          setValue("");
        }}
      >
        <label className="mb-2 block text-xs uppercase tracking-[0.18em] text-mist">Brief the Orchestrator</label>
        <textarea
          className="min-h-[132px] w-full rounded-3xl border border-line/70 bg-night/80 px-4 py-3 text-sm text-white outline-none transition placeholder:text-mist/50 focus:border-signal/60"
          onChange={(event) => setValue(event.target.value)}
          placeholder="Describe the feature, refactor, or bug you want the harness to tackle."
          value={value}
        />
        <div className="mt-3 flex items-center justify-between">
          <div className="text-xs uppercase tracking-[0.16em] text-mist">Dry run safe by default</div>
          <button
            className="rounded-full bg-signal px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
            type="submit"
          >
            Send
          </button>
        </div>
      </form>
    </aside>
  );
}
