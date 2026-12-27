"use client";
import { useEffect, useRef, useState } from "react";
import { colori } from "@/data/catalogo";
import { trova } from "@/data/foto";
import { Tracciato, useMenoMovimento } from "@/lib/movimento";
import type { Stile } from "@/lib/negozio";
import type { Modello, Posizione, Scena } from "@/lib/scena-maglietta";

export type Capo = { modello: Modello; posizione: Posizione; foto: string; frase: string; stile: Stile; colore: string };
type Props = Capo & { lato: 0 | 1; suLato: (l: 0 | 1) => void; className?: string; /** Quando compare si gira un momento sul davanti e torna alla foto. */ saluta?: boolean; vicino?: boolean; /** Alla prima apparizione, con il punto dello schermo in cui sta la foto. */ suPronta?: (foto: DOMRect) => void };

export function Maglietta3D({ modello, posizione, vicino = false, foto, frase, stile, colore, lato, suLato, className = "", saluta, suPronta }: Props) {
  const tela = useRef<HTMLCanvasElement>(null);
  const scena = useRef<Scena | null>(null);
  const [stato, setStato] = useState<"attesa" | "pronta" | "senza">("attesa");
  const fermo = useMenoMovimento();
  const c = colori.find((x) => x.id === colore) ?? colori[0];
  const latoIniziale = useRef(lato);
  const annuncio = useRef(suPronta);

  // three.js si carica solo quando la maglietta sta per entrare nello schermo.
  useEffect(() => {
    let via = false;
    const o = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      try {
        const { creaScena } = await import("@/lib/scena-maglietta");
        if (via || !tela.current) return;
        const s = await creaScena(tela.current, fermo);
        if (via) return s.distruggi();
        scena.current = s;
        if (latoIniziale.current) s.mostra(1);
        setStato("pronta");
      } catch {
        setStato("senza");
      }
    }, { rootMargin: "500px" });
    o.observe(tela.current!.parentElement!);
    return () => {
      via = true;
      o.disconnect();
      scena.current?.distruggi();
      scena.current = null;
      setStato("attesa");
    };
  }, [fermo]);

  useEffect(() => {
    if (stato !== "pronta") return;
    const t = setTimeout(() => scena.current?.vesti({ modello, posizione, tinta: c.tinta, inchiostro: c.inchiostro, foto: `/foto/${foto}-1800.webp`, frase, stile }).then(() => {
      if (scena.current) annuncio.current?.(scena.current.riquadroFoto());
      annuncio.current = undefined;
    }).catch(() => setStato("senza")), 60);
    return () => clearTimeout(t);
  }, [stato, c, modello, posizione, foto, frase, stile]);
  useEffect(() => {
    if (stato === "pronta") scena.current?.mostra(lato);
  }, [lato, stato]);
  useEffect(() => {
    if (stato === "pronta") scena.current?.avvicina(vicino);
  }, [vicino, stato]);

  const salutata = useRef(false);
  useEffect(() => {
    if (!saluta || fermo || stato !== "pronta") return;
    let t: ReturnType<typeof setTimeout>;
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || salutata.current) return;
      salutata.current = true;
      t = setTimeout(() => {
        suLato(0);
        t = setTimeout(() => suLato(1), 1900);
      }, 900);
    }, { threshold: 0.6 });
    o.observe(tela.current!);
    return () => {
      o.disconnect();
      clearTimeout(t);
    };
  }, [saluta, fermo, stato, suLato]);

  const presa = useRef<{ px: number; g0: number; tr: Tracciato } | null>(null);
  const K = 0.011; // radianti per pixel
  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={tela} role="img" aria-label={`Anteprima della maglietta ${modello}. Davanti la frase "${frase}" ${posizione === "centro" ? "al centro" : `a ${posizione}`}, dietro la foto "${trova(foto).titolo}".`}
        className={`absolute inset-0 h-full w-full touch-pan-y cursor-grab transition-opacity duration-500 active:cursor-grabbing ${stato === "pronta" ? "opacity-100" : "opacity-0"}`}
        onPointerDown={(e) => {
          if (e.button || !scena.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          salutata.current = true;
          presa.current = { px: e.clientX, g0: scena.current.afferra(), tr: new Tracciato() };
          presa.current.tr.aggiungi(e);
        }}
        onPointerMove={(e) => {
          const p = presa.current;
          if (!p) return;
          p.tr.aggiungi(e);
          scena.current?.trascina(p.g0 + (e.clientX - p.px) * K);
        }}
        onPointerUp={() => {
          const p = presa.current;
          presa.current = null;
          if (p && scena.current) suLato(scena.current.lascia(p.tr.velocita().x * K));
        }}
        onPointerCancel={() => {
          if (presa.current && scena.current) suLato(scena.current.lascia(0));
          presa.current = null;
        }}
      />
      {stato === "senza" && (
        // Senza WebGL: le due facce, affiancate e piatte.
        <div className="absolute inset-0 grid grid-cols-2 items-center gap-3 p-4 text-center" style={{ color: c.inchiostro }}>
          <p className="grid aspect-square place-items-center p-3 font-titoli text-base leading-none font-extrabold uppercase" style={{ background: c.tinta }}>{frase}</p>
          <div className="grid aspect-square place-items-center p-3" style={{ background: c.tinta }}>
            <img src={`/foto/${foto}-960.webp`} alt="" className="max-h-full max-w-full" />
          </div>
        </div>
      )}
    </div>
  );
}

export function Lati({ lato, suLato }: { lato: 0 | 1; suLato: (l: 0 | 1) => void }) {
  return (
    <div className="inline-flex gap-1 rounded-[5px] bg-white p-1 shadow-[0_0_0_1.5px_#8c9592]" role="group" aria-label="Lato della maglietta">
      {(["Davanti", "Dietro"] as const).map((n, i) => (
        <button key={n} type="button" aria-pressed={lato === i} onClick={() => suLato(i as 0 | 1)} className={`min-h-11 rounded-[3px] px-5 font-semibold transition-colors ${lato === i ? "bg-inchiostro text-white" : "hover:text-matita"}`}>{n}</button>
      ))}
    </div>
  );
}
