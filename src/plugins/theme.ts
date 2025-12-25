import {
  registerSetting,
  getSetting,
  setSetting,
  onSettingsChange
} from "../ui/settings.js";
import { registerPlugin } from "../injector.js";

const ENABLED = "theme.enabled";
const URL_KEY = "theme.url";
const CSS_KEY = "theme.css.list";

registerSetting<boolean>({
  key: ENABLED,
  label: "Configurar Tema",
  type: "boolean",
  default: false
});

registerSetting<string>({
  key: URL_KEY,
  label: "Tema: link CSS",
  type: "hidden",
  default: ""
});

registerSetting<string[]>({
  key: CSS_KEY,
  label: "Tema: CSS local",
  type: "hidden",
  default: []
});

let styleEls: HTMLStyleElement[] = [];
let pageObserver: MutationObserver | null = null;

function removeCSS() {
  styleEls.forEach(s => s.remove());
  styleEls = [];
}

function applyCSS(cssList: string[]) {
  removeCSS();
  cssList.slice(0, 5).forEach((css, i) => {
    const style = document.createElement("style");
    style.id = `chessmod-theme-${i}`;
    style.textContent = css;
    document.head.appendChild(style);
    styleEls.push(style);
  });
}

async function fetchCSS(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("error");
  return await res.text();
}

function ensureThemeApplied() {
  if (!getSetting<boolean>(ENABLED)) return;
  const cssList = getSetting<string[]>(CSS_KEY);
  if (!cssList.length) return;

  if (!document.querySelector('[id^="chessmod-theme-"]')) {
    applyCSS(cssList);
  }
}

registerPlugin({
  name: "ThemeManager",

  enabled() {
    return true;
  },

  start() {
    const settings = document.querySelector("#chessmod-settings");
    if (!settings) return;

    const box = document.createElement("div");
    box.className = "theme-box tuff tuff-card tuff-col collapsed";

    const url = document.createElement("input");
    url.type = "text";
    url.placeholder = "Link do CSS (opcional)";
    url.value = getSetting<string>(URL_KEY);
    url.className = "tuff-input";
    url.oninput = () => setSetting(URL_KEY, url.value);

    const file = document.createElement("input");
    file.type = "file";
    file.accept = ".css";
    file.multiple = true;
    file.className = "tuff-file";

    file.onchange = async () => {
      const files = Array.from(file.files || []);
      if (!files.length) return;

      const current = getSetting<string[]>(CSS_KEY);
      const remaining = 5 - current.length;

      if (remaining <= 0) {
        showToast("Limite de 5 CSS atingido", true);
        return;
      }

      const texts = await Promise.all(
        files.slice(0, remaining).map(f => f.text())
      );

      const updated = [...current, ...texts].slice(0, 5);
      setSetting(CSS_KEY, updated);

      ensureThemeApplied();
      showToast(`${updated.length}/5 CSS carregados`);
    };

    const apply = document.createElement("button");
    apply.textContent = "Aplicar tema";
    apply.className = "tuff-btn primary";

    apply.onclick = async () => {
      let cssList = getSetting<string[]>(CSS_KEY);

      if (!cssList.length) {
        const link = getSetting<string>(URL_KEY);
        if (!link) return showToast("Informe um CSS", true);

        try {
          const css = await fetchCSS(link);
          cssList = [css];
          setSetting(CSS_KEY, cssList);
        } catch {
          return showToast("Erro ao carregar CSS remoto", true);
        }
      }

      applyCSS(cssList);
      showToast("Tema aplicado");
    };

    const remove = document.createElement("button");
    remove.textContent = "Remover tema";
    remove.className = "tuff-btn ghost";
    remove.onclick = () => {
      removeCSS();
      setSetting(CSS_KEY, []);
      setSetting(URL_KEY, "");
      showToast("Tema removido");
    };

    box.append(url, file, apply, remove);
    settings.appendChild(box);

    function updateUI() {
      const enabled = getSetting<boolean>(ENABLED);
      box.classList.toggle("collapsed", !enabled);
      enabled ? ensureThemeApplied() : removeCSS();
    }

    updateUI();
    onSettingsChange(updateUI);

    pageObserver = new MutationObserver(ensureThemeApplied);
    pageObserver.observe(document.body, { childList: true, subtree: true });

    const uiCSS = document.createElement("style");
    uiCSS.textContent = `
      .theme-box {
        transition: all .25s ease;
        max-height: 320px;
        opacity: 1;
      }

      .theme-box.collapsed {
        max-height: 0;
        opacity: 0;
        padding: 0;
        pointer-events: none;
      }

      .toast {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #262421;
        border: 1px solid #333;
        color: #eaeaea;
        padding: 8px 12px;
        border-radius: 8px;
        font-size: 12px;
        box-shadow: 0 6px 18px rgba(0,0,0,.45);
        animation: toast .2s ease forwards;
        z-index: 999999;
      }

      .toast.error {
        border-color: #7f1d1d;
        color: #fca5a5;
      }

      @keyframes toast {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(uiCSS);
  },

  stop() {
    pageObserver?.disconnect();
    pageObserver = null;
    removeCSS();
  }
});

function showToast(text: string, error = false) {
  const t = document.createElement("div");
  t.className = "toast" + (error ? " error" : "");
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}
