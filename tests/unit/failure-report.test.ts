import { describe, expect, it } from "vitest";
import { buildFailureReport } from "../../src/main/util/failure-report";

describe("buildFailureReport", () => {
  it("renders the markdown report sections", () => {
    const report = buildFailureReport({
      projectPath: "/tmp/project",
      taskId: "task-1",
      attempt: 2,
      maxAttempts: 5,
      action: "run_test",
      instruction: "Run the test suite",
      expectedOutcome: "Tests pass",
      happened: "One test failed",
      verificationResult: "exit 1",
      errorDetails: "Assertion error",
      filesTouched: ["src/main/index.ts"]
    });

    expect(report).toContain("# Failure Report");
    expect(report).toContain("## Verification Result");
    expect(report).toContain("src/main/index.ts");
  });
});
