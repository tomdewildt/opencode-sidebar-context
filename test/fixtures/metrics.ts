import type { Message, Reply, Tokens } from "../../src/metrics.ts";

export const FAKE_MODEL = { id: "claude-opus-5-5", providerID: "anthropic" };

export function buildFakeReply(id: string, tokens: Tokens = buildFakeTokens()): Reply {
  return { id, type: "assistant", time: { created: 0 }, model: FAKE_MODEL, tokens };
}

export function buildFakeTokens(
  overrides: Partial<Omit<Tokens, "cache">> & { read?: number; write?: number } = {},
): Tokens {
  const { read = 0, write = 0, ...rest } = overrides;
  return { input: 0, output: 0, reasoning: 0, ...rest, cache: { read, write } };
}

export function buildFakeUserMessage(id: string): Message {
  return { id, type: "user", time: { created: 0 } };
}
