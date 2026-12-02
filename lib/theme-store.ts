export type Theme = "light" | "dark";
export const DEFAULT_THEME: Theme = "light";
export const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark";

export const THEME_STORAGE_KEY = "obra-certa:theme";
const CHANGE_EVENT = "obra-certa:theme-change";
let sessionTheme: Theme | undefined;

export function getTheme(): Theme {
  if (typeof window === "undefined") return DEFAULT_THEME;
  if (sessionTheme) return sessionTheme;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function setTheme(theme: Theme) {
  if (typeof window === "undefined" || !isTheme(theme)) return;
  sessionTheme = theme;
  try { window.localStorage.setItem(THEME_STORAGE_KEY, theme); } catch {
    // A troca funciona nesta aba mesmo quando o navegador bloqueia persistência.
  }
  window.dispatchEvent(new window.Event(CHANGE_EVENT));
}

export function subscribeTheme(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
    sessionTheme = undefined;
    listener();
  };
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}
