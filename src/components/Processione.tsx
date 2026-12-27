"use client";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { trova } from "@/data/foto";
import { useMenoMovimento } from "@/lib/movimento";
import { Immagine } from "./Immagine";
import { Posa } from "./Posa";

const bn = ["179", "176", "226", "206", "222", "184", "220", "178", "310"].map(trova);
const colore = ["339", "336", "338", "355", "357"].map(trova);
const lista = [...bn, trova("340"), ...colore];

/** Tappe dello scorrimento: arrivo al fotogramma centrale, crescita a tutto schermo, passaggio al colore, ritorno. */
const T = { arrivo: 0.38, pieno: 0.48, colore: 0.6, ritorno: 0.7 };
const liscio = (t: number) => t * t * (3 - 2 * t);

/** La strada: la pellicola avanza con lo scorrimento. A metà una foto riempie lo schermo e diventa a colori. */
export function Processione() {
  const sezione = useRef<HTMLElement>(null);
  const nastro = useRef<HTMLDivElement>(null);
  const fermo = useMenoMovimento();
  const { scrollYProgress: p } = useScroll({ target: sezione, offset: ["start start", "end end"] });
  const x = useMotionValue(0);
  // I fotogrammi fuori campo non si caricherebbero in tempo: li chiedo tutti quando la sezione si avvicina.
  const [vicina, setVicina] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setVicina(true), { rootMargin: "60% 0px" });
    o.observe(sezione.current!);
    return () => o.disconnect();
  }, []);
  const punti = useRef({ perno: 0, fine: 0 });
  // La foto a schermo pieno: `k` è quanto cresce rispetto al fotogramma, `giu` quanto il fotogramma è sotto il centro,
  // `da` e `a` la parte di foto (in %) che resta sullo schermo: sul telefono i lati sono fuori.
  const [pieno, setPieno] = useState({ w: 0, h: 0, k: 1, giu: 0, da: 0, a: 100 });
  const cresce = useTransform(p, [T.arrivo, T.pieno, T.colore, T.ritorno], [0, 1, 1, 0], { clamp: true });
  const scala = useTransform(cresce, (v) => 1 / pieno.k + (1 - 1 / pieno.k) * liscio(v));
  const sale = useTransform(cresce, (v) => pieno.giu * (1 - liscio(v)));
  const sposta = useTransform(cresce, (v) => ((100 - pieno.da - pieno.a) / 200) * pieno.w * liscio(v));
  const visibile = useTransform(cresce, (v) => (v > 0 ? "visible" : "hidden"));
  const taglio = useTransform(p, [T.pieno, T.colore], [pieno.a, pieno.da], { clamp: true });
  const base = useTransform(p, (v) => (v >= T.colore ? "visible" : "hidden"));
  const clip = useTransform(taglio, (v) => `inset(0 0 0 ${v <= pieno.da ? 0 : v >= pieno.a ? 100 : v}%)`);
  const riga = useTransform(taglio, (v) => `${v}%`);
  const rigaVisibile = useTransform(taglio, (v) => (v > pieno.da && v < pieno.a ? 1 : 0));
  const fondo = useTransform(p, [T.pieno, T.colore, 0.94, 1], ["#f1f5f4", "#37b6e6", "#37b6e6", "#f1f5f4"]);

  const aggiorna = (v: number) => {
    const { perno, fine } = punti.current;
    if (v < T.arrivo) x.set(perno * (v / T.arrivo));
    else if (v < T.ritorno) x.set(perno);
    else x.set(perno + (fine - perno) * ((v - T.ritorno) / (1 - T.ritorno)));
  };
  useMotionValueEvent(p, "change", aggiorna);
  useEffect(() => {
    const el = nastro.current!;
    const misura = () => {
      const m = el.querySelector<HTMLElement>("[data-perno]")!;
      punti.current = { perno: -(m.offsetLeft - (innerWidth - m.offsetWidth) / 2), fine: -(el.scrollWidth - innerWidth) };
      const s = m.querySelector<HTMLElement>(".scatto")!, telaio = el.parentElement!;
      const k = Math.max(telaio.clientWidth / s.offsetWidth, telaio.clientHeight / s.offsetHeight);
      const w = s.offsetWidth * k, h = s.offsetHeight * k;
      // Il volto sta a sinistra del centro: se la foto è più larga dello schermo, la inquadro lì.
      const fuori = ((w - telaio.clientWidth) / 2 / w) * 100, verso = Math.min(fuori, 12);
      setPieno({ w, h, k, giu: el.offsetTop + m.offsetTop + s.offsetTop + s.offsetHeight / 2 - telaio.clientHeight / 2, da: fuori - verso, a: 100 - fuori - verso });
      if (!fermo) aggiorna(p.get());
    };
    const o = new ResizeObserver(misura);
    o.observe(el);
    addEventListener("resize", misura);
    return () => {
      o.disconnect();
      removeEventListener("resize", misura);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fermo]);

  // Con la tastiera porto la pagina nel punto in cui il fotogramma è al centro.
  function fuoco(e: React.FocusEvent) {
    if (fermo || !e.target.matches(":focus-visible")) return;
    const posa = e.target.closest<HTMLElement>("[data-posa]");
    if (!posa || !sezione.current) return;
    const { perno, fine } = punti.current;
    const m = Math.min(0, Math.max(fine, -(posa.offsetLeft - (innerWidth - posa.offsetWidth) / 2)));
    const v = m >= perno ? (m / perno) * T.arrivo : T.ritorno + ((m - perno) / (fine - perno)) * (1 - T.ritorno);
    const s = sezione.current;
    scrollTo({ top: s.offsetTop + v * (s.offsetHeight - innerHeight), behavior: "instant" });
  }

  return (
    <motion.section ref={sezione} aria-labelledby="processione" className="relative" style={{ background: fermo ? undefined : fondo, height: fermo ? "auto" : "680vh" }} onFocus={fuoco}>
      <div className={fermo ? "py-16" : "sticky top-0 flex h-svh flex-col justify-center gap-[1.5svh] overflow-clip pb-14 sm:pb-0"}>
        <div className="pagina flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="processione" className="text-[min(19.5vw,14svh)] uppercase sm:text-[clamp(3rem,min(8vw,11svh),7.5rem)]">La processione</h2>
          <p className="max-w-[34ch] sm:pb-2 [@media(max-height:480px)]:hidden">La stessa strada, prima in bianco e nero e poi a colori.</p>
        </div>
        <motion.div
          ref={nastro} className={`flex ${fermo ? "overflow-x-auto" : "w-max will-change-transform"}`}
          style={{ x: fermo ? 0 : x, "--u": "min(78svh / 35, 98vw / 38)" } as never}
          tabIndex={fermo ? 0 : undefined} role={fermo ? "group" : undefined} aria-label={fermo ? "Fotogrammi della processione" : undefined}
        >
          {bn.map((f) => (
            <div key={f.codice} data-posa data-perno={f.codice === "310" ? "" : undefined}>
              <Posa foto={f} lista={lista} larghezza={980} subito={vicina}>
                {f.codice === "310" && !fermo && (
                  <motion.span className="absolute inset-0" style={{ visibility: base }}>
                    <Immagine codice="340" alt="A colori, un uomo anziano con la cravatta rossa e i fiori bianchi alle spalle" sizes="980px" subito={vicina} className="h-full w-full object-cover" />
                  </motion.span>
                )}
              </Posa>
            </div>
          ))}
          {fermo && <div data-posa><Posa foto={trova("340")} lista={lista} larghezza={980} /></div>}
          {colore.map((f) => <div key={f.codice} data-posa><Posa foto={f} lista={lista} larghezza={980} subito={vicina} /></div>)}
        </motion.div>
        {!fermo && (
          <motion.div
            aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2"
            style={{ width: pieno.w, height: pieno.h, marginLeft: -pieno.w / 2, marginTop: -pieno.h / 2, x: sposta, y: sale, scale: scala, visibility: visibile }}
          >
            <Immagine codice="310" alt="" sizes={`${Math.round(pieno.w) || 980}px`} subito={vicina} className="h-full w-full object-cover" />
            <motion.span className="absolute inset-0" style={{ clipPath: clip }}>
              <Immagine codice="340" alt="" sizes={`${Math.round(pieno.w) || 980}px`} subito={vicina} className="h-full w-full object-cover" />
            </motion.span>
            <motion.span className="absolute inset-y-0 w-[3px] bg-white" style={{ left: riga, opacity: rigaVisibile }} />
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}
