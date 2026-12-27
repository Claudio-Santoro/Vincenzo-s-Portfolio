"use client";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { type Foto, trova } from "@/data/foto";
import { useMenoMovimento, useStretto } from "@/lib/movimento";
import { Immagine } from "./Immagine";
import { Posa } from "./Posa";

const bn = ["179", "176", "226", "206", "222", "184", "220", "178", "310"].map(trova);
const colore = ["339", "336", "338", "355", "357"].map(trova);
const lista = [...bn, trova("340"), ...colore];
// Sul telefono le pellicole sono due e scorrono in versi opposti: quella sopra porta il fotogramma centrale.
const sopra = ["179", "226", "222", "220", "310", "339", "338", "357"].map(trova);
const sotto = ["176", "206", "184", "178", "336", "355"].map(trova);
const TAPPA_BN = sotto.findIndex((f) => f.serie === "colore") - 1;

/** Tappe dello scorrimento: arrivo al fotogramma centrale, crescita a tutto schermo, passaggio al colore, ritorno. */
const T = { arrivo: 0.38, pieno: 0.48, colore: 0.6, ritorno: 0.7 };
/** Due pellicole più titolo, testo e menu devono stare in uno schermo. */
const U2 = "min((100svh - 14.75rem) / 70, 98vw / 38)";
const liscio = (t: number) => t * t * (3 - 2 * t);

/** La strada: la pellicola avanza con lo scorrimento. A metà una foto riempie lo schermo e diventa a colori. */
export function Processione() {
  const sezione = useRef<HTMLElement>(null);
  const nastro = useRef<HTMLDivElement>(null);
  const secondo = useRef<HTMLDivElement>(null);
  const fermo = useMenoMovimento();
  const doppia = useStretto() && !fermo;
  const { scrollYProgress: p } = useScroll({ target: sezione, offset: ["start start", "end end"] });
  const x = useMotionValue(0);
  const x2 = useMotionValue(0);
  // I fotogrammi fuori campo non si caricherebbero in tempo: li chiedo tutti quando la sezione si avvicina.
  const [vicina, setVicina] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setVicina(true), { rootMargin: "60% 0px" });
    o.observe(sezione.current!);
    return () => o.disconnect();
  }, []);
  const punti = useRef({ perno: 0, fine: 0, da: 0, primo: 0, poi: 0 });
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
    const { perno, fine, da, primo, poi } = punti.current;
    // La seconda pellicola cambia fotogramma mentre la foto grande la copre.
    const meta = (T.pieno + T.colore) / 2;
    if (v < meta) x2.set(da + (primo - da) * Math.min(1, v / T.arrivo));
    else x2.set(poi * (1 - Math.max(0, (v - T.ritorno) / (1 - T.ritorno))));
    if (v < T.arrivo) x.set(perno * (v / T.arrivo));
    else if (v < T.ritorno) x.set(perno);
    else x.set(perno + (fine - perno) * ((v - T.ritorno) / (1 - T.ritorno)));
  };
  useMotionValueEvent(p, "change", aggiorna);
  useEffect(() => {
    const el = nastro.current!;
    const misura = () => {
      const m = el.querySelector<HTMLElement>("[data-perno]")!;
      const centro = (e: HTMLElement) => -(e.offsetLeft - (innerWidth - e.offsetWidth) / 2);
      const due = secondo.current, pose = due?.querySelectorAll<HTMLElement>("[data-posa]");
      punti.current = {
        perno: centro(m), fine: -(el.scrollWidth - innerWidth),
        da: due ? -(due.offsetWidth - innerWidth) : 0, primo: pose ? centro(pose[TAPPA_BN]) : 0, poi: pose ? centro(pose[TAPPA_BN + 1]) : 0,
      };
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
  }, [fermo, doppia]);

  // Con la tastiera porto la pagina nel punto in cui il fotogramma è al centro.
  function fuoco(e: React.FocusEvent) {
    if (fermo || !e.target.matches(":focus-visible")) return;
    const posa = e.target.closest<HTMLElement>("[data-posa]");
    if (!posa || !sezione.current) return;
    const { perno, fine, da, primo, poi } = punti.current;
    if (secondo.current?.contains(posa)) {
      const m = Math.max(da, Math.min(0, -(posa.offsetLeft - (innerWidth - posa.offsetWidth) / 2)));
      const bianco = [...secondo.current.querySelectorAll("[data-posa]")].indexOf(posa) <= TAPPA_BN;
      return porta(bianco ? ((m - da) / (primo - da)) * T.arrivo : T.ritorno + (1 - m / poi) * (1 - T.ritorno));
    }
    const m = Math.min(0, Math.max(fine, -(posa.offsetLeft - (innerWidth - posa.offsetWidth) / 2)));
    const v = m >= perno ? (m / perno) * T.arrivo : T.ritorno + ((m - perno) / (fine - perno)) * (1 - T.ritorno);
    porta(v);
  }
  function porta(v: number) {
    const s = sezione.current!;
    scrollTo({ top: s.offsetTop + Math.min(1, Math.max(0, v)) * (s.offsetHeight - innerHeight), behavior: "instant" });
  }
  const posa = (f: Foto) => <Posa foto={f} lista={lista} larghezza={680} stretta={82} subito={vicina} />;

  return (
    <motion.section ref={sezione} aria-labelledby="processione" className={`relative ${fermo ? "" : "h-[460svh] sm:h-[560vh]"}`} style={{ background: fermo ? undefined : fondo }} onFocus={fuoco}>
      <div className={fermo ? "py-16" : "sticky top-0 flex h-svh flex-col justify-center gap-[1.8svh] overflow-clip sm:gap-[1.5svh] pb-14 sm:pb-0"}>
        <div className="pagina flex flex-wrap items-end justify-between gap-x-10 gap-y-2 sm:gap-y-3">
          <h2 id="processione" className="text-[min(15.4vw,14svh)] whitespace-nowrap uppercase sm:text-[clamp(3rem,min(8vw,11svh),7.5rem)]">La processione</h2>
          <p className="max-w-[34ch] sm:pb-2 [@media(max-height:480px)]:hidden">La stessa strada, prima in bianco e nero e poi a colori.</p>
        </div>
        <motion.div
          ref={nastro} className={`flex ${fermo ? "overflow-x-auto" : "w-max will-change-transform"}`}
          style={{ x: fermo ? 0 : x, "--u": doppia ? U2 : "min(78svh / 35, 98vw / 38)" } as never}
          tabIndex={fermo ? 0 : undefined} role={fermo ? "group" : undefined} aria-label={fermo ? "Fotogrammi della processione" : undefined}
        >
          {(doppia ? sopra : [...bn, ...(fermo ? [trova("340")] : []), ...colore]).map((f) => (
            <div key={f.codice} data-posa data-perno={f.codice === "310" ? "" : undefined}>
              <Posa foto={f} lista={lista} larghezza={680} stretta={92} subito={vicina}>
                {f.codice === "310" && !fermo && (
                  <motion.span className="absolute inset-0" style={{ visibility: base }}>
                    <Immagine codice="340" alt="A colori, un uomo anziano con la cravatta rossa e i fiori bianchi alle spalle" sizes="(max-width: 639px) 92vw, 680px" subito={vicina} className="h-full w-full object-cover" />
                  </motion.span>
                )}
              </Posa>
            </div>
          ))}
        </motion.div>
        {doppia && (
          <motion.div ref={secondo} className="flex w-max flex-row-reverse will-change-transform" style={{ x: x2, "--u": U2 } as never}>
            {sotto.map((f) => <div key={f.codice} data-posa>{posa(f)}</div>)}
          </motion.div>
        )}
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
