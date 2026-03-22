import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS } from "@shared/events";
import type { AppStateSnapshot, ForemanAPI } from "@shared/types";

const api: ForemanAPI = {
  getState: () => ipcRenderer.invoke(IPC_CHANNELS.stateGet),
  sendChat: (message) => ipcRenderer.send(IPC_CHANNELS.chatSend, message),
  pauseSaga: (sagaId) => ipcRenderer.send(IPC_CHANNELS.sagaPause, sagaId),
  cancelSaga: (sagaId) => ipcRenderer.send(IPC_CHANNELS.sagaCancel, sagaId),
  grantApproval: (taskId) => ipcRenderer.send(IPC_CHANNELS.approvalGrant, taskId),
  denyApproval: (taskId) => ipcRenderer.send(IPC_CHANNELS.approvalDeny, taskId),
  toggleDryRun: (sagaId) => ipcRenderer.send(IPC_CHANNELS.dryRunToggle, sagaId),
  startSession: (projectPath) => ipcRenderer.send(IPC_CHANNELS.sessionStart, projectPath),
  onStateSync: (listener) => {
    const wrapped = (_event: unknown, snapshot: AppStateSnapshot) => listener(snapshot);
    ipcRenderer.on(IPC_CHANNELS.stateSync, wrapped);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.stateSync, wrapped);
  }
};

contextBridge.exposeInMainWorld("foreman", api);
