/* Which of a list of tabs is open, moved through with the arrow keys as well
   as picked. They run across the page unless `column`, a media query, says
   they're in a column: up and down move through them only then, and scroll the
   page as usual otherwise. */

import { useEffect, useRef, useState } from "preact/hooks";

export function useTabs(count: number, column?: string) {
  const [at, setAt] = useState(0);
  const [vertical, setVertical] = useState(false);
  useEffect(() => {
    if (!column) return;
    const media = matchMedia(column);
    const update = () => setVertical(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [column]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (n: number) => {
    const next = (n + count) % count;
    setAt(next);
    tabs.current[next]?.focus();
  };
  const [back, forward] = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  return {
    at,
    orientation: vertical ? ("vertical" as const) : ("horizontal" as const),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === forward) go(at + 1);
      else if (e.key === back) go(at - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(count - 1);
      else return;
      e.preventDefault();
    },
    tab: (n: number) => ({
      ref: (el: HTMLButtonElement | null) => {
        tabs.current[n] = el;
      },
      type: "button" as const,
      role: "tab" as const,
      "aria-selected": n === at,
      tabIndex: n === at ? 0 : -1,
      onClick: () => setAt(n),
    }),
  };
}
