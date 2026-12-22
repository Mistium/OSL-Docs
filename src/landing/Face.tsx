/* The home page's character: a pair of round brackets, which is what OSL
   writes its blocks in, with a face. Its strokes have the round ends of the
   OSL mark. The eyes follow the pointer. */

import { useEffect, useRef } from "preact/hooks";

export type Mood = "smile" | "happy" | "busy" | "worried";

const MOUTHS: Record<Mood, string> = {
  smile: "M8 8 Q 30 28 52 8",
  happy: "M8 6 Q 30 42 52 6 Z",
  busy: "M24 16 a 6 7 0 1 0 12 0 a 6 7 0 1 0 -12 0",
  worried: "M8 20 Q 19 6 30 16 T 52 14",
};

export function Bracket({ side }: { side: "left" | "right" }) {
  return (
    <svg
      class={`bracket bracket--${side}`}
      viewBox="0 0 40 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M36 4 C -4 28, -4 72, 36 96" />
    </svg>
  );
}

export function Face({ mood }: { mood: Mood }) {
  const face = useRef<HTMLDivElement>(null);

  // Moves the glints in the eyes towards the pointer, by setting two custom
  // properties, so following it never renders anything.
  useEffect(() => {
    const el = face.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const look = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height / 2);
        const far = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, far / 160);
        el.style.setProperty("--look-x", ((dx / far) * reach).toFixed(3));
        el.style.setProperty("--look-y", ((dy / far) * reach).toFixed(3));
      });
    };
    addEventListener("pointermove", look, { passive: true });
    return () => {
      removeEventListener("pointermove", look);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={face} class={`face face--${mood}`} aria-hidden="true">
      <i class="face__eye" />
      <i class="face__eye" />
      <svg class="face__mouth" viewBox="0 0 60 36">
        <path d={MOUTHS[mood]} />
      </svg>
    </div>
  );
}
