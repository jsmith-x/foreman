import type { ProviderStatus } from "@shared/types";

export function listProviderStatus(): ProviderStatus[] {
  return [
    {
      id: "anthropic",
      label: "Anthropic",
      envVar: "ANTHROPIC_API_KEY",
      available: Boolean(process.env.ANTHROPIC_API_KEY)
    },
    {
      id: "google",
      label: "Google",
      envVar: "GOOGLE_AI_API_KEY",
      available: Boolean(process.env.GOOGLE_AI_API_KEY)
    },
    {
      id: "openai",
      label: "OpenAI",
      envVar: "OPENAI_API_KEY",
      available: Boolean(process.env.OPENAI_API_KEY)
    }
  ];
}
