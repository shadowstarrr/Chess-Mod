import { onSettingsChange, mountSettingsUI } from "./ui/settings.js";
import { startPlugins, reloadPlugins } from "./injector.js";

import "./plugins";

mountSettingsUI();
startPlugins();

onSettingsChange(() => {
  reloadPlugins();
});
