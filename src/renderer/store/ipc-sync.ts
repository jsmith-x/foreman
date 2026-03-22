import { useAppStore } from "./app";

let initialized = false;

export async function setupIpcSync() {
  if (initialized || !window.foreman) {
    return;
  }

  initialized = true;

  const snapshot = await window.foreman.getState();
  useAppStore.getState().initialize(snapshot);

  window.foreman.onStateSync((nextSnapshot) => {
    useAppStore.getState().initialize(nextSnapshot);
  });
}
