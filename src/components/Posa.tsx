"use client";
import { createContext, use, useEffect, useRef, useState } from "react";
import type { Foto } from "@/data/foto";
import { foto as tutte } from "@/data/foto";
import { useNegozio } from "@/lib/negozio";
import { Immagine } from "./Immagine";
import { useVisore } from "./Visore";

/** Dentro la lente c'è una copia del tavolo: niente link, niente testo per i lettori di schermo. */
export const Copia = createContext(false);

// Tre tratti a mano libera, per non avere cerchi tutti uguali.
const TRATTI = [
  "M30 22C120 2 300 -4 382 20C412 60 408 190 384 236C290 262 110 260 26 238C-4 190 -6 70 24 28C50 8 130 4 210 6",
  "M210 4C330 -4 392 10 398 60C408 140 404 214 372 244C270 264 120 262 34 246C-2 210 -6 96 14 34C60 2 160 6 262 12",
  "M384 40C404 110 406 200 378 240C280 258 100 266 22 240C-6 180 -2 60 28 20C130 -2 310 0 380 24C402 44 404 80 400 120",
];
export function Cerchio({ seme, disegna }: { seme: number; disegna?: boolean }) {
  return (
    <svg className={`cerchio ${disegna ? "disegna" : ""}`} viewBox="0 0 400 256" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d={TRATTI[seme % TRATTI.length]} />
    </svg>
  );
}

type Props = { foto: Foto; lista?: Foto[]; subito?: boolean; spenta?: boolean; doppia?: boolean; /** Larghezza della foto in px su computer. */ larghezza: number; /** La stessa sul telefono, in centesimi dello schermo. */ stretta: number; children?: React.ReactNode };

export function Posa({ foto, lista = tutte, subito, spenta, doppia, larghezza, stretta, children }: Props) {
  const copia = use(Copia);
  const apri = useVisore();
  const { cerchiate } = useNegozio();
  const segnata = cerchiate.includes(foto.codice);
  // Il cerchio si disegna solo quando viene fatto adesso, non a ogni caricamento.
  const [nuova, setNuova] = useState(false);
  const era = useRef<boolean | null>(null);
  useEffect(() => {
    if (era.current === false && segnata) setNuova(true);
    era.current = segnata;
  }, [segnata]);

  const n = tutte.findIndex((f) => f.codice === foto.codice) + 1;
  const r = foto.w / foto.h;
  const misure = r > 1.6 ? { width: "calc(var(--u) * 36)", height: `calc(var(--u) * ${36 / r})` } : { height: "calc(var(--u) * 22.5)", width: `calc(var(--u) * ${22.5 * r})` };
  const nascosta = copia || doppia;
  const lente = copia ? 2.3 : 1;
  const img = (
    <>
      <Immagine codice={foto.codice} alt={nascosta ? "" : foto.alt} subito={subito && !copia} sizes={`(max-width: 999px) ${Math.round(stretta * lente)}vw, ${Math.round(larghezza * lente)}px`} />
      {children}
      {segnata && <Cerchio seme={n} disegna={nuova} />}
    </>
  );
  return (
    <div className={`posa ${foto.serie === "colore" || foto.codice === "mucca" || foto.codice.startsWith("nave") ? "a-colori" : ""} ${spenta ? "spenta" : ""}`}>
      {copia ? (
        <span className="scatto" style={misure}>{img}</span>
      ) : (
        <a
          className="scatto" style={misure} href={`/foto/${foto.slug}/`} data-foto={foto.codice} draggable={false}
          aria-hidden={doppia || undefined} tabIndex={doppia || spenta ? -1 : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
            e.preventDefault();
            apri(foto.codice, lista.map((f) => f.codice), e.currentTarget);
          }}
        >
          {img}
        </a>
      )}
      <span className="numero" aria-hidden="true">{n}</span>
    </div>
  );
}
