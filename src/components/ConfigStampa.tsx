"use client";
import { motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { carte, cornici, euro, formati, formatiPer, prezzoStampa } from "@/data/catalogo";
import { esiste, trova } from "@/data/foto";
import { useMenoMovimento } from "@/lib/movimento";
import { aggiungi } from "@/lib/negozio";
import { Conferma, primaInVendita } from "./ConfigMaglietta";
import { Immagine } from "./Immagine";
import { Scelta, SceltaFoto } from "./Scelte";

// Lo spazio che deve sempre stare nel riquadro, in cm: la scala è unica, quindi stampa e mobile restano in proporzione.
const PARETE = { largo: 138, alto: 138 };
const CENTRO = 90; // altezza da terra del centro della stampa

export function Parete({ codice, formato, cornice, carta, className = "" }: { codice: string; formato: string; cornice: string; carta: string; className?: string }) {
  const f = trova(codice);
  const m = formati.find((x) => x.id === formato) ?? formati[0];
  const tinta = cornici.find((x) => x.id === cornice)?.colore ?? null;
  const fermo = useMenoMovimento();
  const dritta = f.w >= f.h;
  const [w, h] = dritta ? [m.lungo, m.corto] : [m.corto, m.lungo];
  // Un margine bianco tutto attorno: la foto resta intera anche se non è esattamente 3:2.
  const bordo = m.corto * 0.05;
  const k = Math.min((w - bordo * 2) / f.w, (h - bordo * 2) / f.h);
  const cm = (v: number) => `calc(var(--cm) * ${v})`;
  return (
    <div className={`[container-type:size] relative overflow-hidden bg-[#d5dcd9] ${className}`} style={{ background: "linear-gradient(100deg, #e4eae8 0%, #d3dad7 70%, #c5cdca 100%)" }}>
      <div className="absolute inset-0" style={{ "--cm": `min(100cqw / ${PARETE.largo}, 100cqh / ${PARETE.alto})` } as React.CSSProperties}>
        <div className="absolute left-1/2" style={{ bottom: `max(${cm(CENTRO)}, 58%)`, transform: "translate(-50%, 50%)" }}>
          <motion.div
            className="grid place-items-center bg-[#fdfdfb]" initial={false}
            animate={{ width: cm(w), height: cm(h) }} transition={fermo ? { duration: 0 } : { type: "spring", bounce: 0.12, duration: 0.55 }}
            style={{ outline: tinta ? `${"calc(var(--cm) * 1.8)"} solid ${tinta}` : undefined, boxShadow: tinta ? "0 0 0 calc(var(--cm) * 1.8) transparent, calc(var(--cm) * 2.4) calc(var(--cm) * 4) calc(var(--cm) * 5) calc(var(--cm) * 1) rgb(20 30 28 / .42)" : "calc(var(--cm) * .5) calc(var(--cm) * .9) calc(var(--cm) * 1.6) rgb(20 30 28 / .35)" }}
          >
            <span className="relative block" style={{ width: `${((f.w * k) / w) * 100}%`, height: `${((f.h * k) / h) * 100}%` }}>
              <Immagine codice={codice} alt={`Anteprima della stampa: ${f.titolo}`} sizes="(min-width: 1024px) 420px, 60vw" className="h-full w-full object-cover" />
              {carta === "lucida" && <span className="absolute inset-0" style={{ background: "linear-gradient(115deg, rgb(255 255 255 / .26) 0%, transparent 34%, transparent 62%, rgb(255 255 255 / .12) 100%)" }} />}
            </span>
          </motion.div>
        </div>
        {/* Mobile basso, largo 110 cm, per dare la misura. */}
        <div className="absolute inset-x-0 bottom-0 bg-[#a9977f]" style={{ height: cm(9) }} />
        <div className="absolute left-1/2 -translate-x-1/2" style={{ bottom: cm(5), width: cm(110), height: cm(40) }}>
          <div className="absolute inset-x-0 top-0 bg-[#2b2f2d]" style={{ height: cm(31) }}>
            <div className="absolute inset-y-0 left-1/2 w-px bg-black/60" />
            <div className="absolute inset-x-0 top-0 bg-white/12" style={{ height: cm(1.2) }} />
          </div>
          {[5, 102].map((l) => <div key={l} className="absolute bottom-0 bg-[#1b1e1d]" style={{ left: cm(l), width: cm(3), height: cm(10) }} />)}
        </div>
      </div>
    </div>
  );
}

export function ConfigStampa() {
  const chiesta = useSearchParams().get("foto");
  const [foto, setFoto] = useState(esiste(chiesta) && trova(chiesta).vendita ? chiesta : primaInVendita);
  const [voluto, setVoluto] = useState("45x30");
  const [carta, setCarta] = useState("opaca");
  const [cornice, setCornice] = useState("nera");
  const [fatto, setFatto] = useState(false);
  const possibili = formatiPer(trova(foto));
  const formato = possibili.some((f) => f.id === voluto) ? voluto : possibili[possibili.length - 1].id;
  const p = prezzoStampa(formato, carta, cornice);
  const cambia = (f: (v: string) => void) => (v: string) => { f(v); setFatto(false); };

  return (
    <form
      className="pagina grid gap-x-12 gap-y-8 pb-20 lg:grid-cols-[minmax(0,1.25fr)_minmax(24rem,1fr)]"
      onSubmit={(e) => { e.preventDefault(); aggiungi({ tipo: "stampa", foto, formato, carta, cornice }); setFatto(true); }}
    >
      <div className="lg:sticky lg:top-4 lg:self-start">
        <Parete codice={foto} formato={formato} cornice={cornice} carta={carta} className="aspect-square w-full lg:aspect-auto lg:h-[calc(100svh-13.5rem)]" />
      </div>
      <div className="flex flex-col gap-7">
        <SceltaFoto valore={foto} cambia={cambia(setFoto)} />
        <div>
          <Scelta nome="formato" titolo="Formato" valore={formato} cambia={cambia(setVoluto)} voci={possibili} />
          {possibili.length < formati.length && <p className="mt-2 text-base text-grigio">Di questa foto non stampo formati più grandi: perderebbe dettaglio.</p>}
        </div>
        <Scelta nome="carta" titolo="Carta" valore={carta} cambia={cambia(setCarta)} voci={carte} />
        <Scelta nome="cornice" titolo="Cornice" valore={cornice} cambia={cambia(setCornice)} voci={cornici.map((c) => ({ id: c.id, nome: c.nome, tinta: c.colore ?? undefined }))} />
        <p className="text-base text-grigio">La foto è stampata intera, con un margine bianco. Nell&apos;anteprima il mobile è largo 110 cm. La filigrana è solo sul sito, non sulla stampa.</p>
        <Conferma prezzo={p === null ? null : euro(p)} fatto={fatto} etichetta="Aggiungi la stampa" />
      </div>
    </form>
  );
}
