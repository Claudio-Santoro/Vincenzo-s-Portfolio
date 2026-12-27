"use client";
import { useState } from "react";
import { type Foto, foto } from "@/data/foto";
import { useNegozio } from "@/lib/negozio";
import { Posa } from "./Posa";
import { Tavolo } from "./Tavolo";

type Filtro = "tutte" | "processione" | "altrove" | "vendita" | "cerchiate";

export function Sfoglia() {
  const { cerchiate } = useNegozio();
  const [filtro, setFiltro] = useState<Filtro>("tutte");
  const passa: Record<Filtro, (f: Foto) => boolean> = {
    tutte: () => true,
    processione: (f) => f.serie !== "altrove",
    altrove: (f) => f.serie === "altrove",
    vendita: (f) => !!f.vendita,
    cerchiate: (f) => cerchiate.includes(f.codice),
  };
  const accese = foto.filter(passa[filtro]);
  const nomi: [Filtro, string][] = [["tutte", "Tutte"], ["processione", "La processione"], ["altrove", "Altrove"], ["vendita", "In vendita"], ["cerchiate", "Cerchiate"]];
  return (
    <Tavolo className="accendi overflow-clip" riposo={{ codice: "170", x: 0.55, y: 0.5 }} riposoStretto={{ codice: "518", x: 0.45, y: 0.4 }}>
      <div className="pagina pt-6 pb-20 sm:pt-10">
        <h1 className="titolo">Sfoglia</h1>
        <div data-senza-lente className="mt-5 mb-8 flex flex-wrap items-center gap-2" role="group" aria-label="Mostra">
          {nomi.map(([id, nome]) => (
            <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)} className={`min-h-11 rounded-[3px] px-4 font-semibold shadow-[inset_0_0_0_1.5px_#8c9592] transition-colors ${filtro === id ? "bg-inchiostro text-white" : "bg-white hover:text-matita"}`}>
              {nome}
            </button>
          ))}
          <p className="ml-1 text-grigio" aria-live="polite">{filtro === "cerchiate" && !accese.length ? "Apri una foto e cerchiala in rosso: la ritrovi qui." : `${accese.length} foto`}</p>
        </div>
        <div className="foglio">
          <ol>
            {foto.map((f, i) => (
              <li key={f.codice}><Posa foto={f} lista={accese.includes(f) ? accese : foto} spenta={!accese.includes(f)} larghezza={340} stretta={48} subito={i < 6} /></li>
            ))}
          </ol>
        </div>
      </div>
    </Tavolo>
  );
}
