"use client";
import Link from "next/link";
import type { Foto } from "@/data/foto";
import { cerchia, useNegozio } from "@/lib/negozio";
import { parti } from "@/lib/viaggio";

/** Cosa si può fare con una foto. Usato nel visore e nella pagina della foto. */
export function Azioni({ foto, prima }: { foto: Foto; prima?: () => void }) {
  const { cerchiate } = useNegozio();
  const vai = () => {
    parti(foto.codice);
    prima?.();
  };
  const si = cerchiate.includes(foto.codice);
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {foto.vendita && (
        <>
          <Link className="tasto bg-luce! text-inchiostro! hover:bg-matita! hover:text-white! max-sm:flex-1 max-sm:px-3" href={`/stampe/?foto=${foto.codice}`} onClick={vai}>Fanne una stampa</Link>
          <Link className="tasto bg-luce! text-inchiostro! hover:bg-matita! hover:text-white! max-sm:flex-1 max-sm:px-3" href={`/magliette/?foto=${foto.codice}`} onClick={vai}>Mettila su una maglietta</Link>
        </>
      )}
      <button type="button" className="tasto tasto-chiaro max-sm:w-full" aria-pressed={si} onClick={() => cerchia(foto.codice)}>
        {si ? "Togli il cerchio" : "Cerchiala in rosso"}
      </button>
    </div>
  );
}
