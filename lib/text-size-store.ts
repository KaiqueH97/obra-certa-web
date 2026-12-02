export type TextSize = "standard" | "large" | "extra-large";
export const DEFAULT_TEXT_SIZE: TextSize = "standard";
export const isTextSize = (value: unknown): value is TextSize =>
  value === "standard" || value === "large" || value === "extra-large";

export const TEXT_SIZE_STORAGE_KEY = "obra-certa:text-size";
const CHANGE_EVENT = "obra-certa:text-size-change";
let sessionTextSize: TextSize | undefined;

export function getTextSize(): TextSize {
  if (typeof window === "undefined") return DEFAULT_TEXT_SIZE;
  if (sessionTextSize) return sessionTextSize;
  try {
    const saved = window.localStorage.getItem(TEXT_SIZE_STORAGE_KEY);
    return isTextSize(saved) ? saved : DEFAULT_TEXT_SIZE;
  } catch {
    return DEFAULT_TEXT_SIZE;
  }
}

export function setTextSize(textSize: TextSize) {
  if (typeof window === "undefined" || !isTextSize(textSize)) return;
  sessionTextSize = textSize;
  try { window.localStorage.setItem(TEXT_SIZE_STORAGE_KEY, textSize); } catch {
    // A troca funciona nesta aba mesmo quando o navegador bloqueia persistência.
  }
  window.dispatchEvent(new window.Event(CHANGE_EVENT));
}

export function subscribeTextSize(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== TEXT_SIZE_STORAGE_KEY) return;
    sessionTextSize = undefined;
    listener();
  };
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}
