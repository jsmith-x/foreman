import { useEffect } from "react";
import { setupIpcSync } from "@renderer/store/ipc-sync";

export function useIPC() {
  useEffect(() => {
    void setupIpcSync();
  }, []);
}
