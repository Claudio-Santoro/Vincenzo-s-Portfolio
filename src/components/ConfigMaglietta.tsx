"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { colori, euro, FRASE_MAX, frasi, modelli, posizioni, taglie } from "@/data/catalogo";
import { esiste, fotoInVendita, trova } from "@/data/foto";
import { aggiungi, type Stile } from "@/lib/negozio";
import type { Modello, Posizione } from "@/lib/scena-maglietta";
import { atterra } from "@/lib/viaggio";
import { Lati, Maglietta3D } from "./Maglietta3D";
import { Prezzo, Scelta, SceltaFoto } from "./Scelte";

export function ConfigMaglietta() {
  const chiesta = useSearchParams().get("foto");
  const iniziale = esiste(chiesta) && trova(chiesta).vendita ? chiesta : null;
  const [foto, setFoto] = useState(iniziale ?? "mucca");
  const [frase, setFrase] = useState(() => frasi.find((f) => f.foto === (iniziale ?? "mucca"))?.testo ?? frasi[0].testo);
  const [propria, setPropria] = useState("");
  const [usaPropria, setUsaPropria] = useState(false);
  const [stile, setStile] = useState<Stile>("stampatello");
  const [colore, setColore] = useState<string>("bianco");
  const [modello, setModello] = useState<Modello>("oversize");
  const [posizione, setPosizione] = useState<Posizione>("destra");
  const [vicino, setVicino] = useState(false);
  const [taglia, setTaglia] = useState("");
  const [lato, setLato] = useState<0 | 1>(iniziale ? 1 : 0);
  const [errori, setErrori] = useState<{ frase?: string; taglia?: string }>({});
  const [fatto, setFatto] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const boxTaglia = useRef<HTMLDivElement>(null);

  const testo = (usaPropria ? propria : frase).trim();
  const prezzoModello = modelli.find((m) => m.id === modello)?.prezzo ?? null;
  const tocca = () => setFatto(false);
  function invia(e: React.FormEvent) {
    e.preventDefault();
    const err: typeof errori = {};
    if (!testo) err.frase = "Scrivi la frase o scegline una dall'elenco.";
    if (!taglia) err.taglia = "Scegli la taglia.";
    setErrori(err);
    if (err.frase) return campo.current?.focus();
    if (err.taglia) return boxTaglia.current?.querySelector("input")?.focus();
    aggiungi({ tipo: "maglietta", modello, posizione, foto, frase: testo, stile, colore, taglia });
    setFatto(true);
  }

  return (
    <form onSubmit={invia} noValidate className="pagina flex flex-col gap-x-12 lg:grid gap-y-5 pb-28 sm:pb-20 lg:gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(24rem,1fr)]">
      <div className="sticky top-0 z-10 max-lg:-mx-[var(--lato)] max-lg:bg-luce max-lg:px-[var(--lato)] max-lg:pb-2 lg:top-4 lg:self-start [@media(max-height:500px)]:max-lg:static">
        <div className="relative">
          <Maglietta3D modello={modello} posizione={posizione} vicino={vicino} foto={foto} frase={testo} stile={stile} colore={colore} lato={lato} suLato={setLato} suPronta={(r) => atterra(foto, r)} className="h-[42svh] min-h-64 lg:h-[calc(100svh-13.5rem)]" />
          <div className="absolute inset-x-0 bottom-2 flex justify-center gap-2">
            <Lati lato={lato} suLato={setLato} />
            <button type="button" aria-pressed={vicino} onClick={() => setVicino(!vicino)} className={`min-h-11 rounded-[5px] px-4 font-semibold shadow-[0_0_0_1.5px_#8c9592] transition-colors ${vicino ? "bg-inchiostro text-white" : "bg-white hover:text-matita"}`}>Avvicina</button>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-7">
        <Scelta nome="modello" titolo="Modello" valore={modello} cambia={(v) => { setModello(v as Modello); tocca(); }} voci={modelli} />
        <SceltaFoto valore={foto} cambia={(v) => { setFoto(v); setLato(1); tocca(); if (!usaPropria) setFrase(frasi.find((f) => f.foto === v)?.testo ?? frase); }} />
        <fieldset>
          <legend className="mb-2 font-semibold">Frase sul davanti</legend>
          <div className="flex flex-wrap gap-2">
            {frasi.map((f) => (
              <label key={f.testo} className="scelta">
                <input type="radio" name="frase" checked={!usaPropria && frase === f.testo} onChange={() => { setFrase(f.testo); setUsaPropria(false); setLato(0); tocca(); setErrori((x) => ({ ...x, frase: undefined })); }} />
                <span>{f.testo}</span>
              </label>
            ))}
          </div>
          <label className="mt-4 block" htmlFor="propria">Oppure scrivi la tua</label>
          <input
            ref={campo} id="propria" className="campo mt-1.5" type="text" maxLength={FRASE_MAX} value={propria} autoComplete="off"
            aria-invalid={!!errori.frase} aria-describedby="propria-info"
            onFocus={() => setLato(0)}
            onChange={(e) => { setPropria(e.target.value); setUsaPropria(e.target.value.trim() !== ""); tocca(); setErrori((x) => ({ ...x, frase: undefined })); }}
          />
          <p id="propria-info" className={`mt-1.5 text-base ${errori.frase ? "font-semibold text-matita" : "text-grigio"}`}>{errori.frase ?? `Al massimo ${FRASE_MAX} caratteri, ne restano ${FRASE_MAX - propria.length}.`}</p>
        </fieldset>
        <Scelta nome="posizione" titolo="Posizione della frase" valore={posizione} cambia={(v) => { setPosizione(v as Posizione); setLato(0); tocca(); }} voci={posizioni} />
        <Scelta nome="stile" titolo="Scrittura" valore={stile} cambia={(v) => { setStile(v as Stile); setLato(0); tocca(); }} voci={[{ id: "stampatello", nome: "Stampatello" }, { id: "matita", nome: "A mano, in rosso" }]} />
        <Scelta nome="colore" titolo="Colore" valore={colore} cambia={(v) => { setColore(v); tocca(); }} voci={colori} />
        <div ref={boxTaglia}>
          <Scelta nome="taglia" titolo="Taglia" valore={taglia} cambia={(v) => { setTaglia(v); tocca(); setErrori((x) => ({ ...x, taglia: undefined })); }} voci={taglie.map((t) => ({ id: t, nome: t }))} />
          {errori.taglia && <p className="mt-1.5 font-semibold text-matita">{errori.taglia}</p>}
        </div>
        <p className="text-base text-grigio">La filigrana sulla foto è solo sul sito, non sulla maglietta.</p>
        <Conferma prezzo={prezzoModello === null ? null : euro(prezzoModello)} fatto={fatto} etichetta="Aggiungi la maglietta" />
      </div>
    </form>
  );
}

export function Conferma({ prezzo, fatto, etichetta }: { prezzo: string | null; fatto: boolean; etichetta: string }) {
  return (
    <div className="border-t-2 border-inchiostro pt-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Prezzo valore={prezzo} />
        {/* Sul telefono sta sempre sopra il menu, a portata di pollice. */}
        <div className="max-sm:fixed max-sm:inset-x-0 max-sm:bottom-[calc(3rem+env(safe-area-inset-bottom))] max-sm:z-20 max-sm:bg-luce max-sm:px-[var(--lato)] max-sm:py-2 max-sm:shadow-[0_-1px_0_#c3cbc8]">
          <button type="submit" className="tasto max-sm:w-full">{fatto ? "Aggiungine un'altra" : etichetta}</button>
          <p role="status" className={fatto ? "max-sm:text-center sm:mt-1" : ""}>{fatto && <>Aggiunta all&apos;ordine. <Link href="/ordine/" className="inline-flex min-h-11 items-center font-semibold rimando">Vai all&apos;ordine</Link></>}</p>
        </div>
      </div>
    </div>
  );
}
export const primaInVendita = fotoInVendita[0].codice;
