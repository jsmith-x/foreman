import { BrowserWindow, ipcMain } from "electron";
import { IPC_CHANNELS } from "@shared/events";
import type { HarnessRuntime } from "./agents/runtime";

export function registerIpcHandlers(window: BrowserWindow, runtime: HarnessRuntime) {
  ipcMain.handle(IPC_CHANNELS.stateGet, () => runtime.getState());

  ipcMain.on(IPC_CHANNELS.chatSend, (_event, message: string) => {
    void runtime.sendMessage(message);
  });

  ipcMain.on(IPC_CHANNELS.sagaPause, (_event, sagaId: string) => {
    runtime.pauseSaga(sagaId);
  });

  ipcMain.on(IPC_CHANNELS.sagaCancel, (_event, sagaId: string) => {
    void runtime.cancelSaga(sagaId);
  });

  ipcMain.on(IPC_CHANNELS.approvalGrant, (_event, taskId: string) => {
    runtime.grantApproval(taskId);
  });

  ipcMain.on(IPC_CHANNELS.approvalDeny, (_event, taskId: string) => {
    runtime.denyApproval(taskId);
  });

  ipcMain.on(IPC_CHANNELS.dryRunToggle, (_event, sagaId?: string) => {
    runtime.toggleDryRun(sagaId);
  });

  ipcMain.on(IPC_CHANNELS.sessionStart, (_event, projectPath: string) => {
    runtime.startSession(projectPath);
  });

  runtime.onStateChange((snapshot) => {
    if (!window.isDestroyed()) {
      window.webContents.send(IPC_CHANNELS.stateSync, snapshot);
    }
  });
}
