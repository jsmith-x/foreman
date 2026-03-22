import { randomUUID } from "node:crypto";

export function createIdempotencyKey(scope = "task") {
  return `${scope}-${randomUUID()}`;
}
