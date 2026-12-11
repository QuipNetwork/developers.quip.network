"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** A quiet mono Copy control for one address, like the page actions in the strip. */
export function CopyAddress({ address, label }: { address: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }, [address]);

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy the ${label} address`}
      className="inline-flex min-h-[26px] cursor-pointer items-center border border-(--color-fd-border) bg-transparent px-2 [font-family:var(--font-mono)] text-[11px] leading-none font-medium tracking-[0.4px] text-(--color-fd-foreground) uppercase transition-colors duration-150 hover:border-(--color-fd-muted-foreground) hover:bg-(--color-fd-muted) focus-visible:outline-(--color-fd-foreground)! pointer-coarse:min-h-[44px]"
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
