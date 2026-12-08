import { describe, expect, it } from "bun:test";

import { formatContextLines, formatCost, formatPercent } from "../../src/tui/format.ts";

describe("formatContextLines", () => {
  it("lists tokens, usage, cache hit rate and cost when all are known", () => {
    // Act
    const lines = formatContextLines({ usage: { tokens: 100, percent: 25 }, cacheHitRate: 90, cost: 7 });

    // Assert
    expect(lines).toEqual([`${(100).toLocaleString()} tokens`, "25% used", "90% cache hit rate", "$7.00 spent"]);
  });

  it("leaves out what is unknown", () => {
    // Act
    const lines = formatContextLines({ usage: { tokens: 100 }, cacheHitRate: undefined, cost: 0 });

    // Assert
    expect(lines).toEqual([`${(100).toLocaleString()} tokens`]);
  });

  it("keeps a cache hit rate of zero", () => {
    // Act
    const lines = formatContextLines({ usage: undefined, cacheHitRate: 0, cost: 0 });

    // Assert
    expect(lines).toEqual(["0% cache hit rate"]);
  });

  it("returns no lines when nothing is known", () => {
    // Act
    const lines = formatContextLines({ usage: undefined, cacheHitRate: undefined, cost: 0 });

    // Assert
    expect(lines).toEqual([]);
  });
});

describe("formatCost", () => {
  it.each([
    [7, "$7.00"],
    [1234.567, "$1,234.57"],
  ] as const)("formats %d as %s", (dollars, expected) => {
    // Act
    const text = formatCost(dollars);

    // Assert
    expect(text).toBe(expected);
  });
});

describe("formatPercent", () => {
  it.each([
    [23.4, "23%"],
    [99.5, "100%"],
    [0, "0%"],
  ] as const)("rounds %d to %s", (percent, expected) => {
    // Act
    const text = formatPercent(percent);

    // Assert
    expect(text).toBe(expected);
  });
});
