import { log } from "../utils/logger.js";
import configs from "../../configs.json" with { type: "json" };

type SettingType = "boolean" | "string" | "hidden";

interface Setting<T> {
  key: string;
  label: string;
  type: SettingType;
  default: T;
}

const settings = new Map<string, Setting<any>>();
const listeners = new Set<() => void>();

function load(key: string, def: any) {
  log(`Chess Mod injetado com sucesso!`);
  const raw = localStorage.getItem("chessmod:" + key);
  return raw !== null ? JSON.parse(raw) : def;
}

function save(key: string, value: any) {
  localStorage.setItem("chessmod:" + key, JSON.stringify(value));
}

export function registerSetting<T>(setting: Setting<T>) {
  settings.set(setting.key, setting);
  if (localStorage.getItem("chessmod:" + setting.key) === null) {
    save(setting.key, setting.default);
  }
}

export function getSetting<T>(key: string): T {
  const setting = settings.get(key);
  if (!setting) throw new Error("Setting não registrado: " + key);
  return load(key, setting.default);
}

export function setSetting<T>(key: string, value: T) {
  save(key, value);
  notify();
}

export function onSettingsChange(cb: () => void) {
  listeners.add(cb);
}

function notify() {
  for (const l of listeners) l();
}

export function mountSettingsUI() {
  let root = document.querySelector<HTMLDivElement>("#chessmod-settings");

  if (!root) {
    root = document.createElement("div");
    root.id = "chessmod-settings";
    root.className = "cm-panel";

    root.innerHTML = `
      <div class="cm-title">Chess Mod</div>
      <div class="cm-divider"></div>
    `;

    document.body.appendChild(root);
  }

  let toggleBtn = document.querySelector<HTMLButtonElement>(
    "#chessmod-settings-toggle"
  );

  if (!toggleBtn) {
    toggleBtn = document.createElement("button");
    toggleBtn.id = "chessmod-settings-toggle";
    toggleBtn.className = "cm-gear";
    toggleBtn.innerHTML = "⚙️"; // emoji de gear
    document.body.appendChild(toggleBtn);

    toggleBtn.onclick = () => {
      root!.classList.toggle("open");
    };
  }

  root.querySelectorAll("[data-setting]").forEach(e => e.remove());

  for (const setting of settings.values()) {
    if (setting.type === "hidden") continue;

    const row = document.createElement("div");
    row.dataset.setting = setting.key;
    row.className = "cm-row";

    const label = document.createElement("label");
    label.textContent = setting.label;

    let input: HTMLElement;

    if (setting.type === "boolean") {
      const toggle = document.createElement("input");
      toggle.type = "checkbox";
      toggle.checked = getSetting(setting.key);
      toggle.onchange = () =>
        setSetting(setting.key, toggle.checked);
      toggle.className = "cm-switch";
      input = toggle;
    } else {
      const text = document.createElement("input");
      text.type = "text";
      text.value = getSetting(setting.key);
      text.onchange = () =>
        setSetting(setting.key, text.value);
      text.className = "cm-input";
      input = text;
    }

    row.append(label, input);
    root.appendChild(row);
  }

  injectCSS();
}

function injectCSS() {
  if (document.getElementById("cm-style")) return;

  const s = document.createElement("style");
  s.id = "cm-style";
  s.textContent = `
    .cm-panel {
      position: fixed;
      top: 50%;
      right: 20px;
      transform: translateY(-50%) scale(.95);
      opacity: 0;
      pointer-events: none;
      background: #262421;
      border-radius: 12px;
      padding: 16px;
      min-width: 260px;
      color: #eaeaea;
      font-family: "Segoe UI", system-ui, sans-serif;
      box-shadow: 0 12px 32px rgba(0,0,0,.6);
      transition: all .25s ease;
      z-index: 2147483647;
      border: 1px solid #3a3a3a;
    }

    .cm-panel.open {
      opacity: 1;
      transform: translateY(-50%) scale(1);
      pointer-events: auto;
    }

    .cm-title {
      font-weight: 600;
      font-size: 14px;
      color: #f0f0f0;
    }

    .cm-divider {
      height: 1px;
      background: #3a3a3a;
      margin: 10px 0 12px;
    }

    .cm-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      padding: 6px 0;
      color: #d6d6d6;
    }

    .cm-row label {
      cursor: default;
    }

    .cm-input {
      background: #1f1f1f;
      border: 1px solid #3a3a3a;
      border-radius: 6px;
      padding: 6px 8px;
      color: #fff;
      width: 140px;
      font-size: 12px;
      transition: border-color .2s ease;
    }

    .cm-input:focus {
      outline: none;
      border-color: #81b64c;
    }

    .cm-switch {
      appearance: none;
      width: 36px;
      height: 18px;
      background: #555;
      border-radius: 999px;
      position: relative;
      cursor: pointer;
      transition: background .2s ease;
    }

    .cm-switch::after {
      content: "";
      position: absolute;
      width: 14px;
      height: 14px;
      top: 2px;
      left: 2px;
      background: #e0e0e0;
      border-radius: 50%;
      transition: transform .2s ease;
    }

    .cm-switch:checked {
      background: #81b64c;
    }

    .cm-switch:checked::after {
      transform: translateX(18px);
      background: #1a1a1a;
    }

    .cm-gear {
      position: fixed;
      right: 20px;
      bottom: 20px;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      border: none;
      cursor: pointer;
      font-size: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      background: #81b64c;
      box-shadow: 0 6px 18px rgba(0,0,0,.5);
      transition: transform .15s ease, filter .15s ease;
      z-index: 2147483647;
    }

    .cm-gear:hover {
      filter: brightness(1.15);
    }

    .cm-gear:active {
      transform: scale(.92);
    }
  `;
  document.head.appendChild(s);
}

function safeMount() {
  try {
    mountSettingsUI();
  } catch (e) {
    console.error("ChessMod mount error:", e);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", safeMount);
} else {
  safeMount();
}
