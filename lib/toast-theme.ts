import type { ToasterProps } from "react-hot-toast";

// Variáveis emitidas por @theme static: avisos usam a mesma paleta das páginas.
export const toastOptions = {
  style: {
    background: "var(--color-work-surface)",
    color: "var(--color-work-ink)",
    border: "1px solid var(--color-work-muted)",
    fontSize: "1rem",
    lineHeight: "1.5",
    overflowWrap: "anywhere",
    colorScheme: "inherit",
  },
  success: {
    iconTheme: { primary: "var(--color-work-positive)", secondary: "var(--color-work-surface)" },
  },
  error: {
    iconTheme: { primary: "var(--color-work-negative)", secondary: "var(--color-work-surface)" },
  },
  loading: {
    iconTheme: { primary: "var(--color-work-ink)", secondary: "var(--color-work-soft)" },
  },
} satisfies ToasterProps["toastOptions"];
