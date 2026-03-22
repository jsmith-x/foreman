import { describe, expect, it } from "vitest";
import { createIdempotencyKey } from "../../src/main/util/idempotency";

describe("createIdempotencyKey", () => {
  it("prefixes keys with the provided scope", () => {
    expect(createIdempotencyKey("saga")).toMatch(/^saga-/);
  });
});
