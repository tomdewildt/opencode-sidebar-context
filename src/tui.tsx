import { Plugin } from "@opencode/plugin/tui";

import { PLUGIN_ID, registerSidebar } from "./tui/sidebar.tsx";

export default Plugin.define({ id: PLUGIN_ID, setup: registerSidebar });
