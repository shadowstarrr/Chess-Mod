import { registerSetting, getSetting } from "../ui/settings.js";
import { registerPlugin } from "../injector.js";
import { log } from "../utils/logger.js";

const KEY = "myPlugin.enabled";

registerSetting<boolean>({
  key: KEY,
  label: "Example plugin!",
  type: "boolean",
  default: true
});

registerPlugin({
  name: "ExamplePLuginNameHere",

  enabled() {
    return getSetting<boolean>(KEY);
  },

  start() {
    log(`${this.name} Enabled!`);
  },

  stop() {
    log(`${this.name} Unabled!`)
  }
});
