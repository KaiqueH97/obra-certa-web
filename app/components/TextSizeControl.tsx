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

  return <div className="space-y-2">
    <p id={id} className="text-sm font-medium text-work-muted">{t("textSize")}</p>
    <div role="group" aria-labelledby={id} className="preference-segments">
      {options.map((option, index) => <button key={option} type="button"
        aria-label={t(labels[index])} title={t(labels[index])}
        aria-pressed={size === option} onClick={() => setTextSize(option)} className="preference-option font-semibold">
        <span aria-hidden="true" className={index === 0 ? "text-sm" : index === 1 ? "text-lg" : "text-xl"}>Aa</span>
      </button>)}
    </div>
  </div>;
}
