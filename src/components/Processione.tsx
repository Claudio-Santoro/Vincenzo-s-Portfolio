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

/** La strada: la pellicola avanza con lo scorrimento. A metà il bianco e nero diventa colore. */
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
  const taglio = useTransform(p, [0.5, 0.64], [100, 0], { clamp: true });
  const clip = useTransform(taglio, (v) => `inset(0 0 0 ${v}%)`);
  const riga = useTransform(taglio, (v) => `${v}%`);
  const rigaVisibile = useTransform(taglio, (v) => (v > 0 && v < 100 ? 1 : 0));
  const fondo = useTransform(p, [0.52, 0.64, 0.93, 1], ["#f1f5f4", "#37b6e6", "#37b6e6", "#f1f5f4"]);

  const aggiorna = (v: number) => {
    const { perno, fine } = punti.current;
    if (v < 0.5) x.set(perno * (v / 0.5));
    else if (v < 0.66) x.set(perno);
    else x.set(perno + (fine - perno) * ((v - 0.66) / 0.34));
  };
  useMotionValueEvent(p, "change", aggiorna);
  useEffect(() => {
    const el = nastro.current!;
    const misura = () => {
      const m = el.querySelector<HTMLElement>("[data-perno]")!;
      punti.current = { perno: -(m.offsetLeft - (innerWidth - m.offsetWidth) / 2), fine: -(el.scrollWidth - innerWidth) };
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
    const v = m >= perno ? (m / perno) * 0.5 : 0.66 + ((m - perno) / (fine - perno)) * 0.34;
    const s = sezione.current;
    scrollTo({ top: s.offsetTop + v * (s.offsetHeight - innerHeight), behavior: "instant" });
  }

  return (
    <motion.section ref={sezione} aria-labelledby="processione" className="relative" style={{ background: fermo ? undefined : fondo, height: fermo ? "auto" : "560vh" }} onFocus={fuoco}>
      <div className={fermo ? "py-16" : "sticky top-0 flex h-svh flex-col justify-center gap-[2.5svh] overflow-clip pb-14 sm:pb-0"}>
        <div className="pagina flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="processione" className="text-[min(19.5vw,14svh)] uppercase sm:text-[clamp(3rem,min(9vw,13svh),8.5rem)]">La processione</h2>
          <p className="max-w-[34ch] sm:pb-2">La stessa strada, prima in bianco e nero e poi a colori.</p>
        </div>
        <motion.div
          ref={nastro} className={`flex ${fermo ? "overflow-x-auto" : "w-max will-change-transform"}`}
          style={{ x: fermo ? 0 : x, "--u": "min(68svh / 35, 96vw / 38)" } as never}
          tabIndex={fermo ? 0 : undefined} role={fermo ? "group" : undefined} aria-label={fermo ? "Fotogrammi della processione" : undefined}
        >
          {bn.map((f) => (
            <div key={f.codice} data-posa data-perno={f.codice === "310" ? "" : undefined}>
              <Posa foto={f} lista={lista} larghezza={980} subito={vicina}>
                {f.codice === "310" && !fermo && (
                  <>
                    <motion.span className="absolute inset-0 overflow-hidden" style={{ clipPath: clip }}>
                      <Immagine codice="340" alt="A colori, un uomo anziano con la cravatta rossa e i fiori bianchi alle spalle" sizes="980px" subito={vicina} className="h-full w-full object-cover" />
                    </motion.span>
                    <motion.span className="absolute inset-y-0 w-[3px] bg-white" style={{ left: riga, opacity: rigaVisibile }} />
                  </>
                )}
              </Posa>
            </div>
          ))}
          {fermo && <div data-posa><Posa foto={trova("340")} lista={lista} larghezza={980} /></div>}
          {colore.map((f) => <div key={f.codice} data-posa><Posa foto={f} lista={lista} larghezza={980} subito={vicina} /></div>)}
        </motion.div>
      </div>
    </motion.section>
  );
}
