import { useMemo } from "react";
import { useAppStore } from "@renderer/store/app";

export function useSagaDetail() {
  const selectedSagaId = useAppStore((state) => state.selectedSagaId);
  const sagas = useAppStore((state) => state.sagas);
  const tasks = useAppStore((state) => state.tasks);

  return useMemo(() => {
    if (!selectedSagaId) {
      return null;
    }

    const saga = sagas.find((item) => item.id === selectedSagaId);

    if (!saga) {
      return null;
    }

    return {
      saga,
      tasks: tasks[selectedSagaId] ?? []
    };
  }, [selectedSagaId, sagas, tasks]);
}
