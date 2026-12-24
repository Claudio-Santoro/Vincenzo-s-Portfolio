"use client";
import { animate, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useMenoMovimento } from "@/lib/movimento";
import { Copia } from "./Posa";

const ZOOM = 2.3;

/** La foto su cui riposa la lente, e il punto della foto in frazioni. */
type Riposo = { codice: string; x: number; y: number };
type Props = { children: React.ReactNode; className?: string; riposo: Riposo; riposoStretto?: Riposo };

/** Centro di riposo in coordinate del tavolo. Usa gli offset, così ignora l'animazione d'entrata. */
function punto(tavolo: HTMLElement, p: Riposo) {
  const a = tavolo.querySelector<HTMLElement>(`[data-foto="${p.codice}"]`);
  if (!a) return { x: tavolo.clientWidth / 2, y: tavolo.clientHeight / 2 };
  let x = a.offsetWidth * p.x, y = a.offsetHeight * p.y;
  for (let e: HTMLElement | null = a; e && e !== tavolo; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y };
}

/** Un tavolo luminoso con una lente appoggiata sopra. La lente contiene una copia ingrandita del tavolo. */
export function Tavolo({ children, className = "", riposo, riposoStretto = riposo }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const lente = useRef<HTMLDivElement>(null);
  const fermo = useMenoMovimento();
  const [dim, setDim] = useState<{ w: number; h: number; r: number } | null>(null);
  const [pronta, setPronta] = useState(false);
  const mossa = useRef(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const molla = fermo ? { stiffness: 4000, damping: 200 } : { stiffness: 520, damping: 42, mass: 0.9 };
  const x = useSpring(mx, molla);
  const y = useSpring(my, molla);
  const scala = useMotionValue(0);
  const r = dim?.r ?? 0;
  const cx = useTransform(x, (v) => r - v * ZOOM);
  const cy = useTransform(y, (v) => r - v * ZOOM);

  useEffect(() => {
    const el = ref.current!;
    const oss = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      setDim({ w, h, r: (lente.current?.offsetWidth ?? 0) / 2 });
      if (!mossa.current) {
        const p = punto(el, w < 1000 ? riposoStretto : riposo);
        // La lente nasce già al suo posto, senza attraversare il tavolo.
        [mx, x].forEach((v) => v.jump(p.x));
        [my, y].forEach((v) => v.jump(p.y));
      } else {
        mx.set(Math.min(mx.get(), w));
        my.set(Math.min(my.get(), h));
      }
    });
    oss.observe(el);
    return () => oss.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Le immagini della lente si caricano dopo quelle del tavolo.
  useEffect(() => {
    const via = () => setTimeout(() => setPronta(true), 350);
    if (document.readyState === "complete") {
      const t = via();
      return () => clearTimeout(t);
    }
    window.addEventListener("load", via, { once: true });
    return () => window.removeEventListener("load", via);
  }, []);
  useEffect(() => {
    if (pronta) animate(scala, 1, fermo ? { duration: 0 } : { type: "spring", bounce: 0.15, duration: 0.6 });
  }, [pronta, fermo, scala]);

  const grande = useRef(1);
  function mostra(v: 0 | 1) {
    if (grande.current === v || !pronta) return;
    grande.current = v;
    animate(scala, v, fermo ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.3 });
  }
  function segui(e: React.PointerEvent) {
    if (e.pointerType !== "mouse") return;
    const b = ref.current!.getBoundingClientRect();
    mossa.current = true;
    mx.set(e.clientX - b.left);
    my.set(e.clientY - b.top);
    mostra((e.target as Element).closest("[data-senza-lente]") ? 0 : 1);
  }

  // Sul telefono la lente è un oggetto: si prende e si sposta, il resto della pagina scorre normalmente.
  const presa = useRef<{ dx: number; dy: number } | null>(null);
  function prendi(e: React.PointerEvent) {
    if (e.pointerType === "mouse") return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    mossa.current = true;
    presa.current = { dx: mx.get() - e.clientX, dy: my.get() - e.clientY };
  }
  function sposta(e: React.PointerEvent) {
    if (!presa.current || !dim) return;
    const nx = Math.max(0, Math.min(dim.w, e.clientX + presa.current.dx));
    const ny = Math.max(0, Math.min(dim.h, e.clientY + presa.current.dy));
    [mx, x].forEach((v) => v.jump(nx));
    [my, y].forEach((v) => v.jump(ny));
  }

  return (
    <div ref={ref} className={`tavolo ${className}`} onPointerMove={segui}>
      {children}
      <motion.div ref={lente} className="lente" aria-hidden="true" style={{ x, y, scale: scala }} onPointerDown={prendi} onPointerMove={sposta} onPointerUp={() => (presa.current = null)} onPointerCancel={() => (presa.current = null)}>
        <div className="manico" />
        <div className="vetro">
          {pronta && dim && (
            <motion.div className="copia" inert style={{ x: cx, y: cy, scale: ZOOM, width: dim.w, height: dim.h }}>
              <Copia value={true}>{children}</Copia>
            </motion.div>
          )}
        </div>
        <div className="ghiera" />
      </motion.div>
    </div>
  );
}
