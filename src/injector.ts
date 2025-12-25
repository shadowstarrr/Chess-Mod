export interface Plugin {
  name: string;
  enabled?: () => boolean;
  start: () => void;
  stop?: () => void;
}

const plugins = new Map<string, Plugin>();
const running = new Set<string>();

const TUFF_ID = "tuff-css";

function injectTuffCSS() {
  if (document.getElementById(TUFF_ID)) return;

  const style = document.createElement("style");
  style.id = TUFF_ID;
  style.textContent = `
.tuff {
  font-family: Inter, system-ui, sans-serif;
  color: #e5e7eb;
}

.tuff-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tuff-card {
  background: #262421;
  border: 1px solid #333;
  border-radius: 12px;
  padding: 12px;
}

.tuff-input,
.tuff-file {
  background: #1f1f1f;
  border: 1px solid #3a3a3a;
  border-radius: 8px;
  padding: 8px 10px;
  color: #fff;
  font-size: 13px;
}

.tuff-input:focus,
.tuff-file:focus {
  outline: none;
  border-color: #81b64c;
}

.tuff-btn {
  padding: 8px 12px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  border: none;
  transition: filter .15s ease, background .15s ease;
}

.tuff-btn.primary {
  background: #81b64c;
  color: #1a1a1a;
}

.tuff-btn.primary:hover {
  filter: brightness(1.1);
}

.tuff-btn.ghost {
  background: transparent;
  border: 1px solid #3a3a3a;
  color: #cfcfcf;
}

.tuff-btn.ghost:hover {
  background: #1f1f1f;
  color: #fff;
}
  `;

  document.head.appendChild(style);
}

export function registerPlugin(plugin: Plugin) {
  plugins.set(plugin.name, plugin);
}

export function startPlugins() {
  injectTuffCSS();
  for (const p of plugins.values()) {
    syncPlugin(p);
  }
}

export function reloadPlugins() {
  injectTuffCSS();
  for (const p of plugins.values()) {
    syncPlugin(p);
  }
}

function syncPlugin(plugin: Plugin) {
  const enabled = plugin.enabled?.() ?? true;

  if (enabled && !running.has(plugin.name)) {
    plugin.start();
    running.add(plugin.name);
  }

  if (!enabled && running.has(plugin.name)) {
    plugin.stop?.();
    running.delete(plugin.name);
  }
}