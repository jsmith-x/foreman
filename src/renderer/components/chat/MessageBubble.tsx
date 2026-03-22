import type { ChatMessage } from "@shared/types";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[90%] rounded-3xl px-4 py-3 text-sm leading-6 ${
          isUser ? "bg-signal text-white" : "bg-panel-soft text-slate-100"
        }`}
      >
        <div className="mb-1 text-[11px] uppercase tracking-[0.18em] text-white/70">{message.role}</div>
        <div>{message.content}</div>
      </div>
    </div>
  );
}
