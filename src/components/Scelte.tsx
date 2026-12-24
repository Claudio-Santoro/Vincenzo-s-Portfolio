"use client";
import { fotoInVendita } from "@/data/foto";
import { useNegozio } from "@/lib/negozio";
import { Immagine } from "./Immagine";
import { Cerchio } from "./Posa";

type Voce = { id: string; nome: string; tinta?: string };

export function Scelta({ nome, titolo, voci, valore, cambia }: { nome: string; titolo: string; voci: readonly Voce[]; valore: string; cambia: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{titolo}</legend>
      <div className="flex flex-wrap gap-2">
        {voci.map((v) => (
          <label key={v.id} className="scelta">
            <input type="radio" name={nome} value={v.id} checked={valore === v.id} onChange={() => cambia(v.id)} />
            <span>
              {v.tinta && <i aria-hidden="true" className="size-5 rounded-full shadow-[0_0_0_1.5px_#8c9592]" style={{ background: v.tinta }} />}
              {v.nome}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Le foto in vendita: prima quelle cerchiate in rosso. */
export function SceltaFoto({ valore, cambia }: { valore: string; cambia: (v: string) => void }) {
  const { cerchiate } = useNegozio();
  const ordinate = [...fotoInVendita].sort((a, b) => Number(cerchiate.includes(b.codice)) - Number(cerchiate.includes(a.codice)));
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">Foto</legend>
      <div className="grid grid-cols-5 gap-1.5 bg-pellicola p-1.5">
        {ordinate.map((f, i) => (
          <label key={f.codice} className="group relative block aspect-[3/2]">
            <input type="radio" name="foto" value={f.codice} checked={valore === f.codice} onChange={() => cambia(f.codice)} className="peer absolute inset-0 z-10 cursor-pointer opacity-0" />
            <Immagine codice={f.codice} alt={f.titolo} sizes="120px" className="h-full w-full object-cover opacity-75 transition-opacity group-hover:opacity-100 peer-checked:opacity-100" />
            <span className="pointer-events-none absolute inset-0 peer-checked:shadow-[inset_0_0_0_3px_#f1f5f4] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-matita" />
            {cerchiate.includes(f.codice) && <Cerchio seme={i} />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Prezzo({ valore }: { valore: string | null }) {
  return valore ? <p className="text-2xl font-semibold tabular-nums">{valore}</p> : <p className="max-w-[26ch] leading-snug"><b className="font-semibold">Prezzo su richiesta.</b> Te lo scrive Vincenzo quando risponde all&apos;ordine.</p>;
}
