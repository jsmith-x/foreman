export const IPC_CHANNELS = {
  stateGet: "state:get",
  stateSync: "state:full_sync",
  chatSend: "chat:send",
  sagaPause: "saga:pause",
  sagaCancel: "saga:cancel",
  approvalGrant: "approval:grant",
  approvalDeny: "approval:deny",
  dryRunToggle: "dryrun:toggle",
  sessionStart: "session:start"
} as const;
