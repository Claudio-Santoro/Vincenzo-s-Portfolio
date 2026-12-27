/** La foto scelta viaggia fino alla pagina dopo: parte da dov'è e atterra sulla stampa o sulla maglietta. */
let volo: { codice: string; img: HTMLElement; da: DOMRect; scade: ReturnType<typeof setTimeout> } | null = null;

function via() {
  if (!volo) return;
  clearTimeout(volo.scade);
  volo.img.remove();
  volo = null;
}

export function parti(codice: string) {
  via();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const vera = document.querySelector<HTMLImageElement>(".visore[open] [data-attuale] img, article img");
  if (!vera?.currentSrc) return;
  const da = vera.getBoundingClientRect();
  const img = new Image();
  img.src = vera.currentSrc;
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.style.cssText = `position:fixed;left:${da.left}px;top:${da.top}px;width:${da.width}px;height:${da.height}px;z-index:60;pointer-events:none;transform-origin:0 0`;
  document.body.append(img);
  // Se la pagina nuova non la reclama, sparisce da sola.
  volo = { codice, img, da, scade: setTimeout(via, 4000) };
}

/** `coperta`: l'elemento vero, nascosto finché la foto in volo non ci arriva sopra. */
export function atterra(codice: string, a: { left: number; top: number; width: number; height: number }, coperta?: HTMLElement) {
  if (!volo) return;
  if (volo.codice !== codice || !a.width) return via();
  const { img, da } = volo;
  if (coperta) coperta.style.visibility = "hidden";
  img
    .animate({ transform: ["none", `translate(${a.left - da.left}px, ${a.top - da.top}px) scale(${a.width / da.width}, ${a.height / da.height})`] }, { duration: 620, easing: "cubic-bezier(.3,.7,.1,1)", fill: "forwards" })
    .finished.catch(() => {})
    .then(() => {
      if (coperta) coperta.style.visibility = "";
      if (volo?.img === img) via();
    });
}
