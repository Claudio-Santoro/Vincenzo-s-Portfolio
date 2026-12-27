"use client";
import { use, useEffect, useId, useRef } from "react";
import type { Foto } from "@/data/foto";
import { proietta, Tracciato, useMenoMovimento } from "@/lib/movimento";
import { Copia, Posa } from "./Posa";

/** Una striscia di pellicola senza fine: si tira, si lancia, e scorre un po' con la pagina. */
export function Striscia({ foto, verso, larghezza, stretta, nome }: { foto: Foto[]; verso: 1 | -1; larghezza: number; stretta: number; nome: string }) {
  const copia = use(Copia);
  const ref = useRef<HTMLDivElement>(null);
  const fermo = useMenoMovimento();
  const id = useId();

  useEffect(() => {
    if (copia) return;
    const el = ref.current!;
    // La posizione è una variabile sul tavolo, così regge anche una copia dentro la lente.
    const radice = el.closest<HTMLElement>(".tavolo")!;
    let x = 0, v = 0, raf = 0, prima = 0, presa: { x: number; px: number; id: number; mossa: boolean } | null = null, ultimoY = scrollY, meta: number | null = null;
    const giro = () => el.scrollWidth / 2;
    const scrivi = () => {
      const g = giro();
      radice.style.setProperty(`--${nome}`, `${-((((-x % g) + g) % g))}px`);
    };
    const passo = (t: number) => {
      const dt = Math.min(32, t - (prima || t - 16));
      prima = t;
      if (meta !== null) {
        const d = meta - x;
        x += d * (1 - Math.exp(-dt / 90));
        if (Math.abs(d) < 0.5) meta = null;
      } else {
        x += (v * dt) / 1000;
        v *= Math.pow(0.9972, dt);
        if (Math.abs(v) < 6) v = 0;
      }
      scrivi();
      if (v || meta !== null) raf = requestAnimationFrame(passo);
      else raf = prima = 0;
    };
    const via = () => {
      if (!raf) raf = requestAnimationFrame(passo);
    };
    const tr = new Tracciato();
    const giu = (e: PointerEvent) => {
      if (e.button) return;
      v = 0;
      meta = null;
      presa = { x, px: e.clientX, id: e.pointerId, mossa: false };
      tr.aggiungi(e);
    };
    const muovi = (e: PointerEvent) => {
      if (!presa || e.pointerId !== presa.id) return;
      tr.aggiungi(e);
      const d = e.clientX - presa.px;
      if (!presa.mossa && Math.abs(d) > 8) {
        presa.mossa = true;
        presa.px = e.clientX;
        el.setPointerCapture(e.pointerId);
        return;
      }
      if (presa.mossa) {
        x = presa.x + e.clientX - presa.px;
        scrivi();
      }
    };
    let blocca = false;
    const su = (e: PointerEvent) => {
      if (!presa || e.pointerId !== presa.id) return;
      if (presa.mossa) {
        blocca = true;
        setTimeout(() => (blocca = false), 60);
        const s = tr.velocita().x;
        if (fermo) x += proietta(s, 0.99);
        v = fermo ? 0 : Math.max(-5000, Math.min(5000, s));
        via();
      }
      presa = null;
    };
    const click = (e: MouseEvent) => {
      if (!blocca) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const rotella = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      v = 0;
      x -= e.deltaX;
      scrivi();
    };
    const scorri = () => {
      const d = scrollY - ultimoY;
      ultimoY = scrollY;
      if (fermo || presa?.mossa || scrollY > innerHeight * 1.5) return;
      x += d * 0.35 * verso;
      scrivi();
    };
    const fuoco = (e: FocusEvent) => {
      const a = (e.target as HTMLElement).closest(".posa") as HTMLElement | null;
      if (!a || !(e.target as HTMLElement).matches(":focus-visible")) return;
      meta = Math.max(-giro() + 1, -(a.offsetLeft - (innerWidth - a.offsetWidth) / 2));
      v = 0;
      via();
    };
    el.addEventListener("pointerdown", giu);
    el.addEventListener("pointermove", muovi);
    el.addEventListener("pointerup", su);
    el.addEventListener("pointercancel", su);
    el.addEventListener("click", click, true);
    el.addEventListener("wheel", rotella, { passive: false });
    el.addEventListener("focusin", fuoco);
    addEventListener("scroll", scorri, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", giu);
      el.removeEventListener("pointermove", muovi);
      el.removeEventListener("pointerup", su);
      el.removeEventListener("pointercancel", su);
      el.removeEventListener("click", click, true);
      el.removeEventListener("wheel", rotella);
      el.removeEventListener("focusin", fuoco);
      removeEventListener("scroll", scorri);
    };
  }, [copia, fermo, nome, verso]);

  return (
    <div className={verso > 0 ? "entra-sx" : "entra-dx"}>
      <div ref={ref} className="striscia" style={{ transform: `translate3d(var(--${nome}, 0px), 0, 0)` }}>
        {[0, 1].map((k) => foto.map((f, i) => <Posa key={`${id}${k}${f.codice}`} foto={f} lista={foto} larghezza={larghezza} stretta={stretta} doppia={k === 1} subito={k === 0 && i < 4} />))}
      </div>
    </div>
  );
}
