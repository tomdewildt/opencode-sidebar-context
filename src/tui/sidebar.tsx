import type { Plugin } from "@opencode/plugin/tui";
import { For, Show } from "solid-js";

import { findLatestReply, getCacheHitRate, getContextUsage } from "../metrics.ts";
import { formatContextLines } from "./format.ts";

export const OPENCODE_SIDEBAR_CONTEXT_PLUGIN_ID = "tomdewildt.sidebar.context";

export function registerSidebar(context: Plugin.Context): () => void {
  return context.ui.slot({
    before: "sidebar.content",
    render: (props) => {
      const lines = () => {
        const session = context.data.session.get(props.sessionID);
        const messages = context.data.session.message.list(props.sessionID);
        const reply = findLatestReply(messages, session?.revert?.messageID);
        const models = context.data.location.model.list(session?.location) ?? [];
        return formatContextLines({
          usage: reply ? getContextUsage(reply, models) : undefined,
          cacheHitRate: reply ? getCacheHitRate(reply) : undefined,
          cost: context.data.session.cost(props.sessionID),
        });
      };

      return (
        <Show when={lines().length > 0}>
          <box>
            <text fg={context.theme.text.base}>
              <b>Context</b>
            </text>
            <For each={lines()}>{(line) => <text fg={context.theme.text.muted}>{line}</text>}</For>
          </box>
        </Show>
      );
    },
  });
}
