"use client";

import { useEffect } from "react";

/**
 * The site footer sits below the docs layout (so it can run full width), and the sidebar and the
 * "On this page" rail are sticky inside that layout, a full viewport tall. Once the footer scrolls
 * into view the layout ends above the viewport bottom, and sticky would push both rails up under
 * the top bar to keep them inside it.
 *
 * This publishes how much of the viewport the footer (anything below the layout) covers as
 * `--quip-footer-inset` on <html>. global.css takes it off the rails' heights, so they get shorter
 * instead of moving: their tops stay at the bar and their own lists still scroll to the end.
 */
export function FooterInset() {
  useEffect(() => {
    const layout = document.getElementById("nd-notebook-layout");
    if (!layout) return;
    const root = document.documentElement;
    let last = Number.NaN;

    const update = () => {
      const inset = Math.max(0, window.innerHeight - layout.getBoundingClientRect().bottom);
      if (Math.abs(inset - last) < 0.5) return;
      last = inset;
      root.style.setProperty("--quip-footer-inset", `${inset}px`);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // The page's height changes as images, diagrams and folders load or open.
    const observer = new ResizeObserver(update);
    observer.observe(layout);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
      root.style.removeProperty("--quip-footer-inset");
    };
  }, []);

  return null;
}
