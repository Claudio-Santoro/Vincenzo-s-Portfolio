"use client";
import Link from "next/link";
import { useInView } from "motion/react";
import { useRef, useState } from "react";
import { Parete } from "./ConfigStampa";
import { Lati, Maglietta3D } from "./Maglietta3D";

export function Negozio() {
  const [lato, setLato] = useState<0 | 1>(1);
  // La stampa parte appesa alla parete e, quando la guardi, viene avanti.
  const parete = useRef<HTMLDivElement>(null);
  const vista = useInView(parete, { once: true, amount: 0.75 });
  return (
    <section aria-labelledby="negozio" className="pagina py-20 sm:py-28">
      <h2 id="negozio" className="titolo">Portala a casa,<br />o addosso</h2>
      <div className="mt-10 grid gap-x-6 gap-y-14 lg:grid-cols-2">
        <div>
          <div className="tavolo">
            <Maglietta3D modello="oversize" posizione="destra" foto="mucca" frase="Rumino, poi rispondo" stile="stampatello" colore="bianco" lato={lato} suLato={setLato} saluta className="h-[52svh] sm:h-[min(70svh,38rem)]" />
            <div className="absolute inset-x-0 bottom-2 flex justify-center"><Lati lato={lato} suLato={setLato} /></div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-[30ch] text-xl leading-snug">La foto sulla schiena, una frase sul petto. Anche scritta da te.</p>
            <Link href="/magliette/" className="tasto max-sm:w-full">Componi la maglietta</Link>
          </div>
        </div>
        <div ref={parete}>
          <Parete vicino={vista} codice="sant-agata" formato="60x40" cornice="nera" carta="opaca" className="aspect-square w-full sm:aspect-auto sm:h-[min(70svh,38rem)]" />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-[30ch] text-xl leading-snug">Stampe fino a 60 × 40 cm, con o senza cornice.</p>
            <Link href="/stampe/" className="tasto max-sm:w-full">Scegli la stampa</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
