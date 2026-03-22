import Anthropic from "@anthropic-ai/sdk";
import type { ChatParams, ChatResponse, ModelProvider } from "./interface";

export class AnthropicProvider implements ModelProvider {
  id = "anthropic";
  private readonly client = process.env.ANTHROPIC_API_KEY
    ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    : null;

  isAvailable() {
    return Boolean(this.client);
  }

  async chat(params: ChatParams): Promise<ChatResponse> {
    if (!this.client) {
      throw new Error("ANTHROPIC_API_KEY is not configured.");
    }

    const response: any = await this.client.messages.create({
      model: params.model,
      system: params.system,
      max_tokens: params.max_tokens ?? 1_024,
      messages: params.messages.map((message) => ({
        role: message.role === "assistant" ? "assistant" : "user",
        content: message.content
      }))
    });

    const text = Array.isArray(response.content)
      ? response.content
          .map((item: any) => ("text" in item ? item.text : ""))
          .join("\n")
          .trim()
      : "";

    return {
      content: text,
      tokens_in: response.usage?.input_tokens ?? 0,
      tokens_out: response.usage?.output_tokens ?? 0,
      cost_usd: 0
    };
  }
}
