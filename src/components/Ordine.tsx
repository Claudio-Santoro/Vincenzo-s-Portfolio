"use client";
import Link from "next/link";
import { useState } from "react";
import { contatti, euro } from "@/data/catalogo";
import { trova } from "@/data/foto";
import { type Articolo, dettagli, prezzo, quantita, rimetti, testoOrdine, useNegozio } from "@/lib/negozio";
import { Immagine } from "./Immagine";

export function Ordine() {
  const { ordine } = useNegozio();
  const [nome, setNome] = useState("");
  const [note, setNote] = useState("");
  const [errore, setErrore] = useState(false);
  const [copiato, setCopiato] = useState<"" | "si" | "no">("");
  const [aperta, setAperta] = useState(false);
  const [tolto, setTolto] = useState<{ a: Articolo; posto: number } | null>(null);

  const avviso = (
    <p role="status" className="min-h-7">
      {tolto && <>{trova(tolto.a.foto).titolo} tolta dall&apos;ordine. <button type="button" className="font-semibold rimando" onClick={() => { rimetti(tolto.a, tolto.posto); setTolto(null); }}>Rimettila</button></>}
    </p>
  );
  if (!ordine.length)
    return (
      <div className="pagina pb-28">
        <p className="mb-6 max-w-[40ch] text-xl">Qui non c&apos;è ancora niente. Scegli una foto e falla diventare una stampa o una maglietta.</p>
        <div className="flex flex-wrap gap-3"><Link href="/provino/" className="tasto">Apri il provino</Link></div>
        <div className="mt-6">{avviso}</div>
      </div>
    );

  const prezzi = ordine.map((a) => { const p = prezzo(a); return p === null ? null : p * a.quantita; });
  const totale = prezzi.every((p) => p !== null) ? prezzi.reduce<number>((s, p) => s + (p ?? 0), 0) : null;
  const testo = testoOrdine(ordine, nome, note);
  const controlla = () => {
    if (nome.trim()) return true;
    setErrore(true);
    document.getElementById("nome")?.focus();
    return false;
  };

  return (
    <div className="pagina grid gap-x-14 gap-y-12 pb-24 lg:grid-cols-[minmax(0,1.35fr)_minmax(22rem,1fr)]">
      <div>
        <ul>
          {ordine.map((a, i) => (
            <li key={a.id} className="grid grid-cols-[7rem_1fr] gap-x-4 border-t-2 border-inchiostro py-5 sm:grid-cols-[13rem_1fr_auto] sm:gap-x-6">
              <div className="bg-pellicola p-1.5 self-start"><Immagine codice={a.foto} alt="" sizes="208px" className="h-auto w-full" /></div>
              <div>
                <h2 className="text-3xl sm:text-4xl">{a.tipo === "stampa" ? "Stampa" : "Maglietta"}: {trova(a.foto).titolo}</h2>
                <ul className="mt-2 text-grigio">{dettagli(a).map((d) => <li key={d}>{d}</li>)}</ul>
                {prezzi[i] !== null && <p className="mt-1 font-semibold tabular-nums">{euro(prezzi[i])}</p>}
              </div>
              <div className="col-span-2 mt-3 flex items-center gap-1 sm:col-span-1 sm:mt-0 sm:flex-col sm:items-end">
                <div className="flex items-center" role="group" aria-label="Quantità">
                  <button type="button" className="grid size-11 place-items-center text-2xl hover:text-matita disabled:opacity-35" aria-label="Una in meno" disabled={a.quantita === 1} onClick={() => quantita(a.id, a.quantita - 1)}>−</button>
                  <span className="min-w-7 text-center font-semibold tabular-nums">{a.quantita}</span>
                  <button type="button" className="grid size-11 place-items-center text-2xl hover:text-matita" aria-label="Una in più" onClick={() => quantita(a.id, a.quantita + 1)}>+</button>
                </div>
                <button type="button" className="min-h-11 px-3 rimando" onClick={() => { setTolto({ a, posto: i }); quantita(a.id, 0); }}>Togli</button>
              </div>
            </li>
          ))}
        </ul>
        {avviso}
      </div>
      <form
        className="flex flex-col gap-5 self-start lg:sticky lg:top-4" noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!controlla()) return;
          location.href = `mailto:${contatti.email}?subject=${encodeURIComponent(`Ordine di ${nome.trim()}`)}&body=${encodeURIComponent(testo.replace(/\n/g, "\r\n"))}`;
          setAperta(true);
        }}
      >
        {totale === null ? <p className="text-xl">Vincenzo ti risponde con prezzo, tempi e costo di spedizione. Non paghi nulla adesso.</p> : <p className="text-3xl font-semibold tabular-nums">Totale {euro(totale)}<span className="block text-lg font-normal">Spedizione esclusa. Non paghi nulla adesso.</span></p>}
        <div>
          <label htmlFor="nome" className="font-semibold">Il tuo nome</label>
          <input id="nome" className="campo mt-1.5" autoComplete="name" value={nome} aria-invalid={errore} aria-describedby={errore ? "nome-errore" : undefined} onChange={(e) => { setNome(e.target.value); setErrore(false); }} />
          {errore && <p id="nome-errore" className="mt-1.5 font-semibold text-matita">Scrivi il tuo nome.</p>}
        </div>
        <div>
          <label htmlFor="note" className="font-semibold">Note, se servono</label>
          <textarea id="note" rows={3} className="campo mt-1.5" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <button type="submit" className="tasto">Prepara l&apos;email per Vincenzo</button>
        <p role="status" className="min-h-7">
          {aperta && <>Dovrebbe essersi aperta la tua app di posta: l&apos;ordine parte solo quando premi invia lì. </>}
          Se preferisci, <button type="button" className="font-semibold rimando" onClick={async () => { if (!controlla()) return; try { await navigator.clipboard.writeText(testo); setCopiato("si"); } catch { setCopiato("no"); } }}>copia il testo</button> e mandalo a <b className="font-semibold wrap-anywhere">{contatti.email}</b>.
          {copiato === "si" && <strong className="block text-matita">Testo copiato.</strong>}
        </p>
        {copiato === "no" && <textarea readOnly rows={8} className="campo" value={testo} aria-label="Testo dell'ordine da copiare" onFocus={(e) => e.target.select()} />}
      </form>
    </div>
  );
}
