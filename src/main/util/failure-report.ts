import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

interface FailureReportInput {
  projectPath: string;
  taskId: string;
  attempt: number;
  maxAttempts: number;
  action: string;
  instruction: string;
  expectedOutcome: string;
  happened: string;
  verificationResult: string;
  errorDetails: string;
  filesTouched: string[];
}

export function buildFailureReport(input: FailureReportInput) {
  return `# Failure Report

**Task ID:** ${input.taskId}
**Attempt:** ${input.attempt} of ${input.maxAttempts}
**Action:** ${input.action}
**Timestamp:** ${new Date().toISOString()}

## Instruction

${input.instruction}

## Expected Outcome

${input.expectedOutcome}

## What Happened

${input.happened}

## Verification Result

${input.verificationResult}

## Error Details

${input.errorDetails}

## Files Touched

${input.filesTouched.join("\n")}
`;
}

export async function writeFailureReport(input: FailureReportInput) {
  const reportPath = join(
    input.projectPath,
    ".harness",
    "failures",
    `${input.taskId}-attempt-${input.attempt}.md`
  );

  await mkdir(dirname(reportPath), { recursive: true });
  await writeFile(reportPath, buildFailureReport(input), "utf8");
  return reportPath;
}
