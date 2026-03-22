import type { CompensationAction } from "@shared/types";

export async function runCompensations(actions: CompensationAction[]) {
  return actions.map((action) => action.description);
}
