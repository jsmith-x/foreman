export interface ProviderMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ProviderToolDefinition {
  name: string;
  description: string;
}

export interface ChatParams {
  model: string;
  system: string;
  messages: ProviderMessage[];
  tools?: ProviderToolDefinition[];
  max_tokens?: number;
}

export interface ChatResponse {
  content: string;
  tokens_in: number;
  tokens_out: number;
  cost_usd: number;
}

export interface ModelProvider {
  id: string;
  chat: (params: ChatParams) => Promise<ChatResponse>;
  isAvailable: () => boolean;
}
