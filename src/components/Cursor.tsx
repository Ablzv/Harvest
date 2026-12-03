import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib/hooks";

const INTERACTIVE = "a, button, [role='button'], [data-cursor='hover']";

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const root = document.documentElement;
    const reduced = prefersReducedMotion();
    let activated = false;

    const activate = () => {
      if (activated) return;
      activated = true;
      root.dataset.cursor = "on";
    };

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let ringX = pointerX;
    let ringY = pointerY;
    let frame = 0;
    let idle = true;

    const render = () => {
      frame = requestAnimationFrame(render);
      const ease = reduced ? 1 : 0.16;
      ringX += (pointerX - ringX) * ease;
      ringY += (pointerY - ringY) * ease;
      dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    };

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (idle) {
        idle = false;
        ringX = pointerX;
        ringY = pointerY;
      }
      activate();
    };

    const setActive = (active: boolean) => {
      ring.classList.toggle("is-active", active);
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target;
      setActive(target instanceof Element && Boolean(target.closest(INTERACTIVE)));
    };

    const onDown = () => {
      ring.classList.add("is-down");
    };

    const onUp = () => {
      ring.classList.remove("is-down");
    };

    const onLeave = () => {
      root.dataset.cursor = "off";
      idle = true;
    };

    const onEnter = () => {
      if (activated) root.dataset.cursor = "on";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);

    render();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
      root.dataset.cursor = "off";
    };
  }, []);

  return (
    <>
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} aria-hidden="true" />
    </>
  );
}
