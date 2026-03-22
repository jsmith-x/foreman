import type { FileLockInfo } from "@shared/types";

export function FileLockIndicator({ lock }: { lock: FileLockInfo }) {
  return (
    <div className="rounded-2xl border border-line/60 bg-night/80 px-3 py-2 text-sm text-mist">
      <div className="font-medium text-slate-100">{lock.filePath}</div>
      <div className="mt-1 text-xs uppercase tracking-[0.16em] text-mist/80">
        Locked by {lock.taskId}
      </div>
    </div>
  );
}
