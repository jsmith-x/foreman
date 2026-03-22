import type { ChatParams, ChatResponse, ModelProvider } from "./interface";

export class GoogleProvider implements ModelProvider {
  id = "google";

  isAvailable() {
    return Boolean(process.env.GOOGLE_AI_API_KEY);
  }

  async chat(_params: ChatParams): Promise<ChatResponse> {
    throw new Error("Google provider wiring is reserved for Phase 5.");
  }
}
