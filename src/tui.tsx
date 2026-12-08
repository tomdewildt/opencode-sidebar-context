import { Plugin } from "@opencode/plugin/tui";

import { OPENCODE_SIDEBAR_CONTEXT_PLUGIN_ID, registerSidebar } from "./tui/sidebar.tsx";

export default Plugin.define({ id: OPENCODE_SIDEBAR_CONTEXT_PLUGIN_ID, setup: registerSidebar });
