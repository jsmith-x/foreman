import { SAGA_COLUMNS } from "@shared/constants";
import type { Saga } from "@shared/types";
import { Column } from "./Column";

export function Board({
  sagas,
  onSelect
}: {
  sagas: Saga[];
  onSelect: (sagaId: string) => void;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-4">
      {SAGA_COLUMNS.map((column) => (
        <Column
          key={column.key}
          title={column.label}
          sagas={sagas.filter((saga) => saga.status === column.key)}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
