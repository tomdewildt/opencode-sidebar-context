import type { ContextUsage } from "../metrics.ts";

const USD_FORMAT = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export interface ContextSummary {
  usage: ContextUsage | undefined;
  cacheHitRate: number | undefined;
  cost: number;
}

export function formatContextLines({ usage, cacheHitRate, cost }: ContextSummary): Array<string> {
  const lines: Array<string> = [];
  if (usage) {
    lines.push(`${formatTokens(usage.tokens)} tokens`);
  }
  if (usage?.percent !== undefined) {
    lines.push(`${formatPercent(usage.percent)} used`);
  }
  if (cacheHitRate !== undefined) {
    lines.push(`${formatPercent(cacheHitRate)} cache hit rate`);
  }
  if (cost > 0) {
    lines.push(`${formatCost(cost)} spent`);
  }
  return lines;
}

export function formatCost(dollars: number): string {
  return USD_FORMAT.format(dollars);
}

export function formatPercent(percent: number): string {
  return `${Math.round(percent)}%`;
}

export function formatTokens(count: number): string {
  return count.toLocaleString();
}
