/* Which of a list of tabs is open, moved through with the arrow keys as well
   as picked. */

import { useRef, useState } from "preact/hooks";

export function useTabs(count: number) {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (n: number) => {
    const next = (n + count) % count;
    setAt(next);
    tabs.current[next]?.focus();
  };
  return {
    at,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") go(at + 1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(at - 1);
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
