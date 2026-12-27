"use client";
import { useSyncExternalStore } from "react";

function useMedia(query: string) {
  return useSyncExternalStore(
    (f) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", f);
      return () => m.removeEventListener("change", f);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
export const useMenoMovimento = () => useMedia("(prefers-reduced-motion: reduce)");
export const useStretto = () => useMedia("(max-width: 639px)");

/** Dove si fermerebbe un oggetto lanciato a questa velocità (px/s). */
export const proietta = (v: number, attrito = 0.998) => ((v / 1000) * attrito) / (1 - attrito);
export const gomma = (oltre: number, dim: number, c = 0.55) => (oltre * dim * c) / (dim + c * Math.abs(oltre));

/** Velocità al rilascio, dagli ultimi 80 ms di movimento. */
export class Tracciato {
  private punti: { t: number; x: number; y: number }[] = [];
  aggiungi(e: { clientX: number; clientY: number }) {
    const t = performance.now();
    this.punti.push({ t, x: e.clientX, y: e.clientY });
    this.punti = this.punti.filter((p) => t - p.t < 80);
  }
  velocita() {
    const a = this.punti[0];
    const b = this.punti.at(-1);
    if (!a || !b || performance.now() - b.t > 60 || b.t - a.t < 8) return { x: 0, y: 0 };
    const s = (b.t - a.t) / 1000;
    return { x: (b.x - a.x) / s, y: (b.y - a.y) / s };
  }
}
