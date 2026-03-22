import { randomUUID } from "node:crypto";
import { EventEmitter } from "node:events";
import { EMPTY_STATE } from "@shared/constants";
import type {
  AppStateSnapshot,
  ChatMessage,
  ProviderStatus,
  Saga,
  SagaStatus
} from "@shared/types";
import { DatabaseStore } from "../db/store";
import { listProviderStatus } from "../providers/registry";
import { OrchestratorAgent } from "./orchestrator";

interface RuntimeOptions {
  databasePath: string;
  projectPath: string;
}

export class HarnessRuntime {
  private readonly emitter = new EventEmitter();
  private readonly database: DatabaseStore;
  private readonly orchestrator = new OrchestratorAgent();
  private state: AppStateSnapshot;

  constructor(private readonly options: RuntimeOptions) {
    this.database = new DatabaseStore(options.databasePath);
    this.state = {
      ...EMPTY_STATE,
      projectPath: options.projectPath,
      providerStatus: listProviderStatus()
    };
  }

  getState() {
    return this.state;
  }

  onStateChange(listener: (snapshot: AppStateSnapshot) => void) {
    this.emitter.on("state", listener);
    return () => this.emitter.off("state", listener);
  }

  startSession(projectPath: string) {
    const now = new Date().toISOString();

    this.state = {
      ...this.state,
      projectPath,
      session: {
        id: randomUUID(),
        createdAt: now,
        updatedAt: now,
        status: "active",
        projectPath,
        configProfile: this.state.activeProfile.name
      }
    };

    this.emit();
  }

  async sendMessage(message: string) {
    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: randomUUID(),
      role: "user",
      content: message,
      createdAt: now
    };

    if (!this.state.session) {
      this.startSession(this.options.projectPath);
    }

    const response = await this.orchestrator.respond(message, this.state);
    const orchestratorMessage: ChatMessage = {
      id: randomUUID(),
      role: "orchestrator",
      content: response.message,
      createdAt: new Date().toISOString()
    };

    const sagas = this.mergeSagas(response.sagas);

    this.state = {
      ...this.state,
      messages: [...this.state.messages, userMessage, orchestratorMessage],
      sagas,
      session: this.state.session
        ? {
            ...this.state.session,
            updatedAt: orchestratorMessage.createdAt
          }
        : null
    };

    this.emit();
  }

  pauseSaga(sagaId: string) {
    this.updateSagaStatus(sagaId, "paused");
  }

  async cancelSaga(sagaId: string) {
    this.updateSagaStatus(sagaId, "failed");
  }

  grantApproval(taskId: string) {
    this.state = {
      ...this.state,
      pendingApprovals: this.state.pendingApprovals.filter((approval) => approval.taskId !== taskId)
    };
    this.emit();
  }

  denyApproval(taskId: string) {
    this.grantApproval(taskId);
  }

  toggleDryRun(_sagaId?: string) {
    const nextDryRun = !this.state.dryRunGlobal;
    this.state = {
      ...this.state,
      dryRunGlobal: nextDryRun,
      activeProfile: {
        ...this.state.activeProfile,
        dryRun: nextDryRun
      }
    };
    this.emit();
  }

  refreshProviderStatus(status: ProviderStatus[]) {
    this.state = {
      ...this.state,
      providerStatus: status
    };
    this.emit();
  }

  private updateSagaStatus(sagaId: string, status: SagaStatus) {
    this.state = {
      ...this.state,
      sagas: this.state.sagas.map((saga) =>
        saga.id === sagaId ? { ...saga, status, updatedAt: new Date().toISOString() } : saga
      )
    };
    this.emit();
  }

  private mergeSagas(incoming: Saga[]) {
    const byId = new Map(this.state.sagas.map((saga) => [saga.id, saga]));

    for (const saga of incoming) {
      byId.set(saga.id, saga);
    }

    return Array.from(byId.values()).sort((left, right) =>
      left.updatedAt < right.updatedAt ? 1 : -1
    );
  }

  private emit() {
    this.database.touch();
    this.emitter.emit("state", this.state);
  }
}
