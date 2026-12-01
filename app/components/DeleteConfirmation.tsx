"use client";

import { usePrivateLocale } from "@/app/hooks/usePrivateLocale";

import { useEffect, useId, useRef } from "react";

type Props = {
  title: string;
  description: string;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

// Confirmação local: acompanha a visibilidade e o ciclo de vida da tela privada.
export function DeleteConfirmation({ title, description, pending, onCancel, onConfirm }: Props) {
  const { locale, p } = usePrivateLocale();
  const id = useId();
  const cancelButton = useRef<HTMLButtonElement>(null);

  useEffect(() => { cancelButton.current?.focus(); }, []);

  return <div
    role="group"
    aria-labelledby={`${id}-title`}
    aria-describedby={`${id}-description`}
    aria-busy={pending}
    className="w-full rounded-xl border border-red-300 bg-work-negative-soft p-4 text-work-ink"
    onKeyDown={event => {
      if (event.key === "Escape" && !pending) {
        event.preventDefault();
        event.stopPropagation();
        onCancel();
      }
    }}
  >
    <p id={`${id}-title`} className="font-bold wrap-break-word">{title}</p>
    <p id={`${id}-description`} className="mt-1 text-sm text-work-muted">{description}</p>
    <div className="mt-3 flex flex-wrap justify-end gap-2">
      <button ref={cancelButton} type="button" disabled={pending} onClick={onCancel}
        className="min-h-11 rounded-lg bg-work-soft px-4 py-2 font-bold text-work-ink hover:bg-work-soft disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-ink">
        <span lang={locale}>{p("Cancelar")}</span>
      </button>
      <button type="button" disabled={pending} onClick={onConfirm}
        className="min-h-11 rounded-lg bg-work-negative px-4 py-2 font-bold text-work-surface hover:bg-work-ink disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-negative">
        <span lang={locale}>{pending ? p("Removendo...") : p("Confirmar exclusão")}</span>
      </button>
    </div>
  </div>;
}
