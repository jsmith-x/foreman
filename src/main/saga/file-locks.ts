import type { FileLockInfo } from "@shared/types";

export class FileLockManager {
  private readonly locks = new Map<string, FileLockInfo>();

  acquireLock(filePath: string, taskId: string, sagaId: string) {
    if (this.locks.has(filePath)) {
      return false;
    }

    this.locks.set(filePath, {
      filePath,
      taskId,
      sagaId,
      lockedAt: new Date().toISOString()
    });
    return true;
  }

  releaseLock(filePath: string) {
    this.locks.delete(filePath);
  }

  getLockedFiles() {
    return Array.from(this.locks.values());
  }
}
