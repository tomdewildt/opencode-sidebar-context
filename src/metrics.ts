export interface ContextUsage {
  tokens: number;
  percent?: number;
}

export interface Message {
  id: string;
  type: string;
  status?: string;
  time: { created: number };
  model?: { id: string; providerID: string };
  tokens?: Tokens;
}

export interface Model {
  id: string;
  providerID: string;
  limit: { context: number };
}

export interface Reply extends Message {
  type: "assistant";
  model: { id: string; providerID: string };
  tokens: Tokens;
}

export interface Tokens {
  input: number;
  output: number;
  reasoning: number;
  cache: { read: number; write: number };
}

export function findLatestReply(messages: ReadonlyArray<Message>, revertMessageID?: string): Reply | undefined {
  const revertIndex = revertMessageID ? messages.findIndex((message) => message.id === revertMessageID) : -1;
  if (revertMessageID && revertIndex === -1) {
    return undefined;
  }

  const end = revertIndex === -1 ? messages.length : revertIndex;
  const compaction = messages.findLastIndex(
    (message, index) => message.type === "compaction" && message.status === "completed" && index < end,
  );

  return messages.findLast((message, index): message is Reply => isReply(message) && index > compaction && index < end);
}

export function getCacheHitRate(reply: Reply): number | undefined {
  const { read, write } = reply.tokens.cache;
  const total = read + write;
  if (total <= 0) {
    return undefined;
  }
  return (read / total) * 100;
}

export function getContextUsage(reply: Reply, models: ReadonlyArray<Model>): ContextUsage | undefined {
  const { input, output, reasoning, cache } = reply.tokens;
  const tokens = input + output + reasoning + cache.read + cache.write;
  if (tokens <= 0) {
    return undefined;
  }

  const model = models.find((item) => item.providerID === reply.model.providerID && item.id === reply.model.id);
  const limit = model?.limit.context;
  if (!limit) {
    return { tokens };
  }
  return { tokens, percent: (tokens / limit) * 100 };
}

function isReply(message: Message): message is Reply {
  return message.type === "assistant" && message.tokens !== undefined && message.model !== undefined;
}
