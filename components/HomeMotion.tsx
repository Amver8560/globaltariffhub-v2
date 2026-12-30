"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Movimiento de la portada. Sin JavaScript, o con "reducir movimiento"
 * activado en el sistema, todo el contenido queda visible y quieto.
 */
export default function HomeMotion({ pause, play }: { pause: string; play: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const root = ref.current?.closest(".gth-home");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("gth-motion");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12 },
    );
    root.querySelectorAll("[data-r]").forEach((el) => io.observe(el));
    return () => { io.disconnect(); root.classList.remove("gth-motion"); };
  }, []);

  // El menú desplegable se cierra al elegir una sección.
  useEffect(() => {
    const menu = ref.current?.closest(".gth-home")?.querySelector<HTMLDetailsElement>(".gth-menu");
    const close = (e: Event) => {
      if (menu?.open && (!menu.contains(e.target as Node) || (e.target as Element).closest("a"))) menu.open = false;
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  useEffect(() => {
    ref.current?.closest(".gth-home")?.classList.toggle("gth-paused", paused);
  }, [paused]);

  return (
    <button ref={ref} type="button" className="gth-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
      {paused ? play : pause}
    </button>
  );
}
