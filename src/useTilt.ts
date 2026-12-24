import { useEffect, type RefObject } from "react";
import { reducedMotion, useLoopsPaused } from "./motion";

/** The most the window leans, in degrees: enough to feel it, never a sway. */
const MAX = 1.6;
/** How much of the way it covers per 60 Hz frame. */
const EASE = 0.06;

/**
 * Leans `target` a little towards a mouse over `area`, slowly, and lays it
 * flat again when the mouse leaves or `enabled` turns off. Nothing moves with
 * a finger, with reduced motion or while the site's animations are paused.
 */
export function useTilt(
  area: RefObject<HTMLElement | null>,
  target: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  const paused = useLoopsPaused();
  const on = enabled && !paused;

  useEffect(() => {
    const el = target.current;
    const zone = area.current;
    if (!el || !zone || reducedMotion()) return;
    const at = {
      x: parseFloat(el.dataset.tiltX ?? "0"),
      y: parseFloat(el.dataset.tiltY ?? "0"),
    };
    const goal = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;

    const step = (now: number) => {
      const k = 1 - (1 - EASE) ** (Math.min(now - last, 64) / (1000 / 60));
      last = now;
      at.x += (goal.x - at.x) * k;
      at.y += (goal.y - at.y) * k;
      const rest = Math.hypot(goal.x - at.x, goal.y - at.y) < 0.004;
      if (rest) Object.assign(at, goal);
      el.dataset.tiltX = String(at.x);
      el.dataset.tiltY = String(at.y);
      // Flat means no transform at all: the text stays sharp.
      el.style.transform =
        at.x || at.y
          ? `perspective(1800px) rotateX(${at.x.toFixed(3)}deg) rotateY(${at.y.toFixed(3)}deg)`
          : "";
      frame = rest ? 0 : requestAnimationFrame(step);
    };
    const go = (x: number, y: number) => {
      goal.x = x;
      goal.y = y;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = zone.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      go(-y * 2 * MAX, x * 2 * MAX);
    };
    const flat = () => go(0, 0);

    if (on) {
      zone.addEventListener("pointermove", onMove);
      zone.addEventListener("pointerleave", flat);
    } else flat();
    return () => {
      cancelAnimationFrame(frame);
      zone.removeEventListener("pointermove", onMove);
      zone.removeEventListener("pointerleave", flat);
    };
  }, [area, target, on]);
}
