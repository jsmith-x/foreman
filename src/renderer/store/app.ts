import { create } from "zustand";
import { EMPTY_STATE } from "@shared/constants";
import type { AppStateSnapshot, ViewKey } from "@shared/types";

interface AppStore extends AppStateSnapshot {
  view: ViewKey;
  selectedSagaId: string | null;
  initialize: (snapshot: AppStateSnapshot) => void;
  setView: (view: ViewKey) => void;
  selectSaga: (sagaId: string | null) => void;
  sendMessage: (message: string) => void;
  pauseSaga: (sagaId: string) => void;
  cancelSaga: (sagaId: string) => void;
  grantApproval: (taskId: string) => void;
  denyApproval: (taskId: string) => void;
  toggleDryRun: (sagaId?: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  ...EMPTY_STATE,
  view: "kanban",
  selectedSagaId: null,
  initialize: (snapshot) => set(() => ({ ...snapshot })),
  setView: (view) => set(() => ({ view })),
  selectSaga: (selectedSagaId) => set(() => ({ selectedSagaId })),
  sendMessage: (message) => {
    window.foreman?.sendChat(message);
  },
  pauseSaga: (sagaId) => window.foreman?.pauseSaga(sagaId),
  cancelSaga: (sagaId) => window.foreman?.cancelSaga(sagaId),
  grantApproval: (taskId) => window.foreman?.grantApproval(taskId),
  denyApproval: (taskId) => window.foreman?.denyApproval(taskId),
  toggleDryRun: (sagaId) => window.foreman?.toggleDryRun(sagaId)
}));
