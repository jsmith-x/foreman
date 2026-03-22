import type { ChatParams, ChatResponse, ModelProvider } from "./interface";

export class OpenAIProvider implements ModelProvider {
  id = "openai";

  isAvailable() {
    return Boolean(process.env.OPENAI_API_KEY);
  }

  async chat(_params: ChatParams): Promise<ChatResponse> {
    throw new Error("OpenAI provider wiring is reserved for Phase 5.");
  }
}
