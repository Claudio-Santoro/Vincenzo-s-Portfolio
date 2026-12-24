"use client";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { createContext, use, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { trova } from "@/data/foto";
import { gomma, proietta, Tracciato, useMenoMovimento } from "@/lib/movimento";
import { useNegozio } from "@/lib/negozio";
import { Azioni } from "./Azioni";
import { Immagine } from "./Immagine";
import { Cerchio } from "./Posa";

type Apri = (codice: string, lista: string[], da: HTMLElement) => void;
const Contesto = createContext<Apri>(() => {});
export const useVisore = () => use(Contesto);

type Aperto = { lista: string[]; i: number; indirizzo: string };
const STACCO = 28;

function riquadro(codice: string, w: number, h: number) {
  const f = trova(codice);
  const alto = 64, basso = w < 640 ? 208 : 116, lato = w < 640 ? 12 : 24;
  const k = Math.min((w - lato * 2) / f.w, (h - alto - basso) / f.h);
  const fw = f.w * k, fh = f.h * k;
  return { w: fw, h: fh, x: (w - fw) / 2, y: alto + (h - alto - basso - fh) / 2 };
}
/** La miniatura visibile di questa foto nella pagina, se c'è. */
function miniatura(codice: string) {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-foto="${codice}"]`)) {
    const b = el.getBoundingClientRect();
    if (b.width && b.right > 0 && b.left < innerWidth && b.bottom > 0 && b.top < innerHeight) return b;
  }
  return null;
}

/** Il visore a schermo intero. La foto cresce dal suo fotogramma e ci torna dentro. */
export function Visore({ children }: { children: React.ReactNode }) {
  const [aperto, setAperto] = useState<Aperto | null>(null);
  const [vista, setVista] = useState({ w: 0, h: 0 });
  const dialogo = useRef<HTMLDialogElement>(null);
  const origine = useRef<DOMRect | null>(null);
  const ritorno = useRef<HTMLElement | null>(null);
  const chiusura = useRef(false);
  const fermo = useMenoMovimento();
  const { cerchiate } = useNegozio();

  const nastro = useMotionValue(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scala = useMotionValue(1);
  const buio = useMotionValue(0);
  const fondo = useTransform(buio, (v) => `rgb(10 11 11 / ${v})`);
  const comandi = useTransform(buio, [0.75, 1], [0, 1]);

  const apri = useCallback<Apri>((codice, lista, da) => {
    origine.current = da.getBoundingClientRect();
    ritorno.current = da;
    chiusura.current = false;
    setVista({ w: innerWidth, h: innerHeight });
    setAperto({ lista, i: Math.max(0, lista.indexOf(codice)), indirizzo: location.pathname + location.search });
    history.pushState(null, "", `/foto/${trova(codice).slug}/`);
  }, []);

  const eAperto = !!aperto;
  useLayoutEffect(() => {
    const d = dialogo.current;
    if (!eAperto || !d || d.open || !aperto) return;
    d.showModal();
    document.documentElement.style.overflow = "hidden";
    nastro.jump(0);
    const o = origine.current!;
    const r = riquadro(aperto.lista[aperto.i], innerWidth, innerHeight);
    if (fermo) {
      x.jump(0); y.jump(0); scala.jump(1); buio.jump(0);
      animate(buio, 1, { duration: 0.2 });
      return;
    }
    scala.jump(o.width / r.w);
    x.jump(o.left + o.width / 2 - (r.x + r.w / 2));
    y.jump(o.top + o.height / 2 - (r.y + r.h / 2));
    buio.jump(0);
    const m = { type: "spring", bounce: 0, duration: 0.5 } as const;
    [x, y].forEach((v) => animate(v, 0, m));
    animate(scala, 1, m);
    animate(buio, 1, m);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eAperto]);

  const fine = useCallback(() => {
    if (!chiusura.current) return;
    dialogo.current?.close();
    document.documentElement.style.overflow = "";
    setAperto(null);
    ritorno.current?.focus({ preventScroll: true });
  }, []);

  /** Anima il ritorno nel fotogramma. L'indirizzo è già stato ripristinato. */
  const rientra = useCallback((codice: string, v = { x: 0, y: 0 }) => {
    chiusura.current = true;
    const b = fermo ? null : miniatura(codice);
    const r = riquadro(codice, innerWidth, innerHeight);
    if (b) {
      const m = { type: "spring", bounce: 0, duration: 0.42 } as const;
      animate(x, b.left + b.width / 2 - (r.x + r.w / 2), { ...m, velocity: v.x });
      animate(y, b.top + b.height / 2 - (r.y + r.h / 2), { ...m, velocity: v.y });
      animate(scala, b.width / r.w, m);
    } else if (!fermo) animate(scala, 0.92, { duration: 0.2 });
    animate(buio, 0, { duration: b ? 0.38 : 0.2 }).then(fine);
  }, [buio, fermo, fine, scala, x, y]);

  const chiudi = useCallback((v?: { x: number; y: number }) => {
    if (!aperto || chiusura.current) return;
    rientra(aperto.lista[aperto.i], v);
    history.back();
  }, [aperto, rientra]);

  useEffect(() => {
    if (!aperto) return;
    const indietro = () => {
      if (!chiusura.current) rientra(aperto.lista[aperto.i]);
    };
    const misura = () => setVista({ w: innerWidth, h: innerHeight });
    addEventListener("popstate", indietro);
    addEventListener("resize", misura);
    return () => {
      removeEventListener("popstate", indietro);
      removeEventListener("resize", misura);
    };
  }, [aperto, rientra]);

  function vai(d: 1 | -1, velocita = 0) {
    if (!aperto || chiusura.current) return;
    const i = aperto.i + d;
    const passo = innerWidth + STACCO;
    const m = { type: "spring", bounce: 0, duration: 0.42 } as const;
    if (i < 0 || i >= aperto.lista.length) {
      animate(nastro, 0, { ...m, bounce: 0.2, velocity: velocita || -d * 600 });
      return;
    }
    setAperto({ ...aperto, i });
    history.replaceState(null, "", `/foto/${trova(aperto.lista[i]).slug}/`);
    // Le immagini sono posizionate rispetto a quella attuale: compenso il cambio e continuo dal punto in cui si trovavano.
    nastro.jump(nastro.get() + d * passo);
    if (fermo) nastro.jump(0);
    else animate(nastro, 0, { ...m, velocity: velocita });
  }

  const gesto = useRef<{ px: number; py: number; asse: "x" | "y" | null; n0: number; x0: number; y0: number; tr: Tracciato } | null>(null);
  function giu(e: React.PointerEvent) {
    if (e.button || (e.target as Element).closest("a,button")) return;
    if (chiusura.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    [nastro, x, y, scala].forEach((v) => v.stop());
    gesto.current = { px: e.clientX, py: e.clientY, asse: null, n0: nastro.get(), x0: x.get(), y0: y.get(), tr: new Tracciato() };
    gesto.current.tr.aggiungi(e);
  }
  function muovi(e: React.PointerEvent) {
    const g = gesto.current;
    if (!g || !aperto) return;
    g.tr.aggiungi(e);
    const dx = e.clientX - g.px, dy = e.clientY - g.py;
    if (!g.asse) {
      if (Math.hypot(dx, dy) < 9) return;
      g.asse = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      g.px = e.clientX;
      g.py = e.clientY;
      return;
    }
    if (g.asse === "x") {
      const n = g.n0 + dx;
      const bordo = (n > 0 && aperto.i === 0) || (n < 0 && aperto.i === aperto.lista.length - 1);
      nastro.set(bordo ? gomma(n, innerWidth) : n);
    } else {
      x.set(g.x0 + dx);
      y.set(g.y0 + dy);
      const t = Math.min(1, Math.abs(g.y0 + dy) / innerHeight);
      scala.set(1 - t * 0.35);
      buio.set(1 - t * 0.9);
    }
  }
  function su() {
    const g = gesto.current;
    gesto.current = null;
    if (!g || !aperto) return;
    const v = g.tr.velocita();
    if (g.asse === "x") {
      const arrivo = nastro.get() + proietta(v.x, 0.997);
      if (arrivo < -innerWidth * 0.4) return vai(1, v.x);
      if (arrivo > innerWidth * 0.4) return vai(-1, v.x);
    }
    if (g.asse === "y" && Math.abs(y.get() + proietta(v.y, 0.997)) > innerHeight * 0.28) return chiudi(v);
    const m = { type: "spring", bounce: 0.12, duration: 0.42 } as const;
    animate(nastro, 0, { ...m, velocity: g.asse === "x" ? v.x : 0 });
    animate(x, 0, { ...m, velocity: g.asse === "y" ? v.x : 0 });
    animate(y, 0, { ...m, velocity: g.asse === "y" ? v.y : 0 });
    animate(scala, 1, m);
    animate(buio, 1, m);
  }

  const f = aperto ? trova(aperto.lista[aperto.i]) : null;
  return (
    <Contesto value={apri}>
      {children}
      <dialog
        ref={dialogo} className="visore" aria-label={f ? `Foto: ${f.titolo}` : undefined}
        onCancel={(e) => { e.preventDefault(); chiudi(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") vai(1); if (e.key === "ArrowLeft") vai(-1); }}
      >
        {aperto && f && (
          <motion.div className="absolute inset-0" style={{ background: fondo }}>
            <motion.div className="absolute inset-0 touch-none cursor-grab active:cursor-grabbing" style={{ x: nastro }} onPointerDown={giu} onPointerMove={muovi} onPointerUp={su} onPointerCancel={su}>
              {[-1, 0, 1].map((d) => {
                const codice = aperto.lista[aperto.i + d];
                if (!codice) return null;
                const r = riquadro(codice, vista.w, vista.h);
                const v = trova(codice);
                return (
                  <motion.div
                    key={codice} className="absolute" aria-hidden={d !== 0}
                    style={{ width: r.w, height: r.h, left: r.x + d * (vista.w + STACCO), top: r.y, ...(d === 0 ? { x, y, scale: scala } : { opacity: comandi }) }}
                  >
                    <Immagine codice={codice} alt={d === 0 ? v.alt : ""} sizes={`${Math.round(r.w)}px`} subito className="block h-full w-full" />
                    {cerchiate.includes(codice) && <Cerchio seme={aperto.lista.indexOf(codice)} disegna />}
                  </motion.div>
                );
              })}
            </motion.div>
            <motion.div className="pointer-events-none absolute inset-0 flex flex-col justify-between *:pointer-events-auto" style={{ opacity: comandi }}>
              <div className="flex h-16 items-center justify-between pr-1 pl-[var(--lato)] sm:pr-[calc(var(--lato)-0.75rem)]">
                <p className="tabular-nums">{aperto.i + 1} di {aperto.lista.length}</p>
                <button type="button" autoFocus className="min-h-12 px-3 font-semibold rimando" onClick={() => chiudi()}>Chiudi</button>
              </div>
              <div className="pagina flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <h2 className="text-4xl sm:text-5xl" aria-live="polite">{f.titolo}{f.luogo && <span className="ml-3 font-sans text-lg font-normal tracking-normal opacity-75">{f.luogo}</span>}</h2>
                <div className="flex flex-wrap items-center gap-2.5 max-sm:w-full">
                  <Azioni foto={f} prima={() => { document.documentElement.style.overflow = ""; history.replaceState(null, "", aperto.indirizzo); dialogo.current?.close(); setAperto(null); }} />
                  <div className="hidden gap-2.5 sm:flex">
                    <button type="button" className="tasto tasto-chiaro px-4" aria-label="Foto precedente" disabled={aperto.i === 0} onClick={() => vai(-1)}><Freccia verso={-1} /></button>
                    <button type="button" className="tasto tasto-chiaro px-4" aria-label="Foto successiva" disabled={aperto.i === aperto.lista.length - 1} onClick={() => vai(1)}><Freccia verso={1} /></button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </dialog>
    </Contesto>
  );
}

export function Freccia({ verso }: { verso: 1 | -1 }) {
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true" style={{ transform: `scaleX(${verso})` }}>
      <path d="M0 8h20M13 1l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}
