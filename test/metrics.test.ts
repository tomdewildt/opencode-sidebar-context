import { describe, expect, it } from "bun:test";

import { findLatestReply, getCacheHitRate, getContextUsage } from "../src/metrics.ts";
import type { Message, Model } from "../src/metrics.ts";
import { buildFakeReply, buildFakeTokens, buildFakeUserMessage, FAKE_MODEL } from "./fixtures/metrics.ts";

const MODELS: Array<Model> = [{ ...FAKE_MODEL, limit: { context: 200_000 } }];

describe("findLatestReply", () => {
  it("returns the last reply when it has tokens", () => {
    // Arrange
    const messages = [
      buildFakeUserMessage("u1"),
      buildFakeReply("a1"),
      buildFakeUserMessage("u2"),
      buildFakeReply("a2"),
    ];

    // Act
    const reply = findLatestReply(messages);

    // Assert
    expect(reply?.id).toBe("a2");
  });

  it("skips replies that have no tokens yet", () => {
    // Arrange
    const pending: Message = { id: "a2", type: "assistant", time: { created: 0 }, model: FAKE_MODEL };

    // Act
    const reply = findLatestReply([buildFakeReply("a1"), pending]);

    // Assert
    expect(reply?.id).toBe("a1");
  });

  it.each([
    ["ignores replies before a completed compaction", "completed", undefined],
    ["keeps replies before a compaction that has not completed", "running", "a1"],
  ] as const)("%s", (_, status, expectedID) => {
    // Arrange
    const messages: Array<Message> = [
      buildFakeReply("a1"),
      { id: "c1", type: "compaction", status, time: { created: 0 } },
    ];

    // Act
    const reply = findLatestReply(messages);

    // Assert
    expect(reply?.id).toBe(expectedID);
  });

  it("ignores replies at or after the undo point", () => {
    // Arrange
    const messages = [buildFakeReply("a1"), buildFakeUserMessage("u2"), buildFakeReply("a2")];

    // Act
    const reply = findLatestReply(messages, "u2");

    // Assert
    expect(reply?.id).toBe("a1");
  });

  it("returns undefined when the undo point is not loaded", () => {
    // Act
    const reply = findLatestReply([buildFakeReply("a1")], "missing");

    // Assert
    expect(reply).toBeUndefined();
  });

  it("returns undefined when the session is empty", () => {
    // Act
    const reply = findLatestReply([]);

    // Assert
    expect(reply).toBeUndefined();
  });
});

describe("getCacheHitRate", () => {
  it("divides cache reads by all cache tokens when caching was used", () => {
    // Arrange
    const reply = buildFakeReply("a", buildFakeTokens({ input: 2, read: 51_205, write: 4801 }));

    // Act
    const rate = getCacheHitRate(reply);

    // Assert
    expect(rate).toBeCloseTo(91.43, 2);
  });

  it("returns undefined when there are no cache tokens", () => {
    // Arrange
    const reply = buildFakeReply("a", buildFakeTokens({ input: 10 }));

    // Act
    const rate = getCacheHitRate(reply);

    // Assert
    expect(rate).toBeUndefined();
  });
});

describe("getContextUsage", () => {
  it("adds all token types and compares them with the model limit when it is known", () => {
    // Arrange
    const reply = buildFakeReply(
      "a",
      buildFakeTokens({ input: 2, output: 85, reasoning: 52, read: 51_205, write: 4801 }),
    );

    // Act
    const usage = getContextUsage(reply, MODELS);

    // Assert
    expect(usage?.tokens).toBe(56_145);
    expect(usage?.percent).toBeCloseTo(28.07, 2);
  });

  it("leaves out the percentage when the model is unknown", () => {
    // Arrange
    const reply = buildFakeReply("a", buildFakeTokens({ input: 100 }));

    // Act
    const usage = getContextUsage(reply, []);

    // Assert
    expect(usage).toEqual({ tokens: 100 });
  });

  it("returns undefined when there are no tokens", () => {
    // Act
    const usage = getContextUsage(buildFakeReply("a"), MODELS);

    // Assert
    expect(usage).toBeUndefined();
  });
});
