import type { PluginObj } from "@babel/core";

declare const plugin: () => PluginObj;
export default plugin;
export = plugin;
