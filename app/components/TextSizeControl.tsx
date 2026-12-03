"use client";

import { useEffect, useId, useSyncExternalStore } from "react";
import { useLocale } from "@/app/hooks/useLocale";
import { DEFAULT_TEXT_SIZE, getTextSize, setTextSize, subscribeTextSize } from "@/lib/text-size-store";

const serverSize = () => DEFAULT_TEXT_SIZE;
const options = ["standard", "large", "extra-large"] as const;
const labels = ["textSizeStandard", "textSizeLarge", "textSizeExtraLarge"] as const;

export function DocumentTextSize() {
  const size = useSyncExternalStore(subscribeTextSize, getTextSize, serverSize);
  useEffect(() => {
    document.documentElement.dataset.textSize = size;
  }, [size]);
  return null;
}

export function TextSizeControl() {
  const { t } = useLocale();
  const id = useId();
  const size = useSyncExternalStore(subscribeTextSize, getTextSize, serverSize);

  return <details className="max-w-full text-work-ink rounded-lg border border-work-muted bg-work-surface p-2">
    <summary id={id} className="min-h-11 cursor-pointer content-center font-semibold focus-visible:outline-2 focus-visible:outline-work-accent">
      {t("textSize")}
    </summary>
    <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2 pt-2">
      {options.map((option, index) => <button key={option} type="button"
        aria-pressed={size === option} onClick={() => setTextSize(option)}
        className={`min-h-11 rounded-lg border border-work-muted px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-work-accent ${size === option ? "bg-work-ink text-work-surface font-bold" : "bg-work-surface text-work-ink"}`}>
        {t(labels[index])}
      </button>)}
    </div>
  </details>;
}
