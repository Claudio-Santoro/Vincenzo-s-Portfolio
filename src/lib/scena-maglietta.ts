import * as THREE from "three";
import cartamodelli from "./cartamodelli.json";
import { proietta } from "./movimento";

export type Modello = keyof typeof cartamodelli;
export type Posizione = "sinistra" | "centro" | "destra";
export type Aspetto = { modello: Modello; tinta: string; inchiostro: string; foto: string; frase: string; stile: "stampatello" | "matita"; posizione: Posizione };

const TELA = 2048;
const AMPIEZZA = 4; // unità della mesh coperte dalla tela
const px = (u: number) => (u / AMPIEZZA) * TELA;
// La scritta sta su un ritaglio del petto con una tela tutta sua, molto più fitta.
const PETTO = { x0: -0.8, x1: 0.8, y0: 0.1, y1: 0.95, densita: 1100 };
const SCRITTA = 0.33; // larghezza massima: circa 9 cm

type Forma = { davanti: THREE.BufferGeometry; dietro: THREE.BufferGeometry; costina: THREE.BufferGeometry; risvolti: THREE.BufferGeometry; petto: THREE.BufferGeometry };

const forme = new Map<Modello, Promise<Forma>>();
function caricaForma(m: Modello) {
  let p = forme.get(m);
  if (!p) {
    p = leggiForma(m);
    p.catch(() => forme.delete(m));
    forme.set(m, p);
  }
  return p;
}
async function leggiForma(m: Modello): Promise<Forma> {
  const risposta = await fetch(`/maglietta-${m}.bin`);
  if (!risposta.ok) throw new Error(`Modello ${m} non trovato`);
  const b = await risposta.arrayBuffer();
  const n = new Uint32Array(b, 0, 8);
  let o = 32;
  const parti = [0, 1, 2, 3].map((i) => {
    const pos = new Float32Array(b, o, n[i * 2] * 3);
    o += pos.byteLength;
    const k = n[i * 2 + 1] * 3;
    const idx = new Uint16Array(b, o, k);
    o += (k + (k % 2)) * 2;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    const uv = new Float32Array((pos.length / 3) * 2);
    for (let v = 0; v < pos.length / 3; v++) {
      if (i === 2) {
        // otto punti per ogni passo lungo il collo
        uv[v * 2] = Math.floor(v / 8) / 144;
        uv[v * 2 + 1] = (v % 8) / 8;
      } else {
        uv[v * 2] = (i === 1 ? -pos[v * 3] : pos[v * 3]) / AMPIEZZA + 0.5;
        uv[v * 2 + 1] = pos[v * 3 + 1] / AMPIEZZA + 0.5;
      }
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  });
  const [davanti, dietro, costina, risvolti] = parti;
  cuci(davanti, dietro);

  // Ritaglio del petto: stessi vertici del davanti, altre coordinate.
  const pos = davanti.getAttribute("position"), idx = davanti.getIndex()!;
  const dentro = (v: number) => pos.getX(v) > PETTO.x0 && pos.getX(v) < PETTO.x1 && pos.getY(v) > PETTO.y0 && pos.getY(v) < PETTO.y1;
  const tri: number[] = [];
  for (let t = 0; t < idx.count; t += 3) {
    const v = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)];
    if (v.every(dentro)) tri.push(...v);
  }
  const uv = new Float32Array(pos.count * 2);
  for (let v = 0; v < pos.count; v++) {
    uv[v * 2] = (pos.getX(v) - PETTO.x0) / (PETTO.x1 - PETTO.x0);
    uv[v * 2 + 1] = (pos.getY(v) - PETTO.y0) / (PETTO.y1 - PETTO.y0);
  }
  const petto = new THREE.BufferGeometry();
  petto.setAttribute("position", pos);
  petto.setAttribute("normal", davanti.getAttribute("normal"));
  petto.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  petto.setIndex(tri);
  return { davanti, dietro, costina, risvolti, petto };
}

/** Sulle cuciture laterali davanti e dietro condividono la normale: niente spigolo luminoso sul profilo. */
function cuci(a: THREE.BufferGeometry, b: THREE.BufferGeometry) {
  const pa = a.getAttribute("position"), pb = b.getAttribute("position"), na = a.getAttribute("normal"), nb = b.getAttribute("normal");
  const chiave = (p: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, i: number) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)}`;
  const bordo = new Map<string, number>();
  for (let i = 0; i < pa.count; i++) if (Math.abs(pa.getZ(i)) < 1e-6) bordo.set(chiave(pa, i), i);
  const v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let j = 0; j < pb.count; j++) {
    if (Math.abs(pb.getZ(j)) > 1e-6) continue;
    const i = bordo.get(chiave(pb, j));
    if (i === undefined) continue;
    v.fromBufferAttribute(na, i).add(w.fromBufferAttribute(nb, j));
    if (v.length() < 0.5) continue; // nell'incavo dell'ascella le due normali si annullano
    v.normalize();
    na.setXYZ(i, v.x, v.y, v.z);
    nb.setXYZ(j, v.x, v.y, v.z);
  }
}

function rilievo(disegna: (i: number, j: number) => number, ripeti: [number, number]) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const d = x.createImageData(64, 64);
  for (let i = 0; i < 64; i++)
    for (let j = 0; j < 64; j++) {
      const v = disegna(i, j);
      d.data.set([v, v, v, 255], (i * 64 + j) * 4);
    }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...ripeti);
  return t;
}

const immagini = new Map<string, Promise<HTMLImageElement>>();
function immagine(src: string) {
  let p = immagini.get(src);
  if (!p) {
    p = new Promise((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = ko;
      i.src = src;
    });
    p.catch(() => immagini.delete(src));
    immagini.set(src, p);
  }
  return p;
}

function righe(x: CanvasRenderingContext2D, testo: string, quante: number) {
  // La divisione più equilibrata in `quante` righe.
  const parole = testo.split(/\s+/).filter(Boolean);
  let meglio: { r: string[]; w: number } | null = null;
  const prova = (da: number, r: string[]) => {
    if (r.length === quante - 1) {
      const tutte = [...r, parole.slice(da).join(" ")];
      const w = Math.max(...tutte.map((q) => x.measureText(q).width));
      if (!meglio || w < meglio.w) meglio = { r: tutte, w };
      return;
    }
    for (let i = da + 1; i <= parole.length - (quante - 1 - r.length); i++) prova(i, [...r, parole.slice(da, i).join(" ")]);
  };
  if (parole.length >= quante) prova(0, []);
  return meglio as { r: string[]; w: number } | null;
}

/** Cuciture di spalle, giromanica, maniche e orlo, disegnate sulla stoffa seguendo il cartamodello. */
function cuciture(x: CanvasRenderingContext2D, modello: Modello) {
  const m = cartamodelli[modello];
  const X = (u: number) => TELA / 2 + px(u), Y = (u: number) => TELA / 2 - px(u);
  const curva = (a: number[], c: number[], b: number[], s: number, d: [number, number] = [0, 0]) => {
    x.beginPath();
    x.moveTo(X(s * (a[0] + d[0])), Y(a[1] + d[1]));
    x.quadraticCurveTo(X(s * (c[0] + d[0])), Y(c[1] + d[1]), X(s * (b[0] + d[0])), Y(b[1] + d[1]));
    x.stroke();
  };
  for (const s of [-1, 1]) {
    // giromanica: solco scuro con un filo di luce accanto
    x.setLineDash([]);
    x.lineWidth = 3;
    x.strokeStyle = "rgba(0,0,0,.26)";
    curva(m.spalla, m.giroC, m.ascella, s);
    x.strokeStyle = "rgba(255,255,255,.14)";
    curva(m.spalla, m.giroC, m.ascella, s, [-0.009, 0]);
    // doppia impuntura di maniche e orlo
    x.lineWidth = 1.6;
    x.setLineDash([6, 3.5]);
    x.strokeStyle = "rgba(0,0,0,.24)";
    const dx = m.manicaFuori[1] - m.manicaDentro[1], dy = -(m.manicaFuori[0] - m.manicaDentro[0]), l = Math.hypot(dx, dy);
    for (const d of [0.075, 0.09]) {
      curva(m.manicaFuori, m.manicaOrloC, m.manicaDentro, s, [(-dx / l) * d, (-dy / l) * d]);
      curva(m.orlo, m.orloC, [0, m.orloCentro], s, [0, d]);
    }
  }
  x.setLineDash([]);
}

export async function creaScena(canvas: HTMLCanvasElement, fermo: boolean) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NoToneMapping;
  const scena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 40);

  scena.add(new THREE.HemisphereLight(0xffffff, 0xaeb6b9, 1.2));
  const chiave = new THREE.DirectionalLight(0xffffff, 2.55);
  chiave.position.set(-3.6, 3, 3.4);
  chiave.castShadow = true;
  chiave.shadow.mapSize.set(2048, 2048);
  chiave.shadow.radius = 5;
  chiave.shadow.bias = -0.0015;
  chiave.shadow.normalBias = 0.05;
  Object.assign(chiave.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 1, far: 12 });
  scena.add(chiave);
  const taglio = new THREE.DirectionalLight(0xffffff, 0.85);
  taglio.position.set(4, 0.8, -1.5);
  scena.add(taglio);

  const jersey = rilievo((i, j) => 128 + 70 * Math.sin((j / 64) * Math.PI * 16) * Math.abs(Math.sin((i / 64) * Math.PI * 16 + ((j >> 2) % 2) * 1.2)) + (Math.random() - 0.5) * 50, [58, 58]);
  const coste = rilievo((_, j) => 128 + 110 * Math.sin((j / 64) * Math.PI * 8), [36, 1]);
  const tela = (w: number, h: number) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = r.capabilities.getMaxAnisotropy();
    return { x: c.getContext("2d")!, t };
  };
  const tele = [tela(TELA, TELA), tela(TELA, TELA)];
  const scritta = tela(Math.round((PETTO.x1 - PETTO.x0) * PETTO.densita), Math.round((PETTO.y1 - PETTO.y0) * PETTO.densita));
  const stoffa = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.95, bumpMap: jersey, bumpScale: 0.5, side: THREE.DoubleSide, ...o });
  const mat = {
    davanti: stoffa({ map: tele[0].t }),
    dietro: stoffa({ map: tele[1].t }),
    costina: stoffa({ bumpMap: coste, bumpScale: 1.5 }),
    risvolti: stoffa({}),
    petto: stoffa({ map: scritta.t, transparent: true, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }),
  };
  const capo = new THREE.Group();
  const pezzo = (m: THREE.Material, ombra = true) => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), m);
    mesh.castShadow = ombra;
    mesh.receiveShadow = true;
    capo.add(mesh);
    return mesh;
  };
  const pezzi: Record<keyof Forma, THREE.Mesh> = { davanti: pezzo(mat.davanti), dietro: pezzo(mat.dietro), costina: pezzo(mat.costina), risvolti: pezzo(mat.risvolti), petto: pezzo(mat.petto, false) };
  capo.visible = false;
  scena.add(capo);

  let sporco = true;
  let raf = 0;
  let morta = false;
  let giro = 0;
  let vel = 0;
  let meta: number | null = 0;
  let prima = 0;
  let modello: Modello | null = null;
  let posizione: Posizione = "destra";
  let vicino = false;
  let proporzione = 1.5;
  // Inquadratura: centro e distanza, con la loro destinazione.
  const occhio = { x: 0, y: 0, z: 9 };
  const mira = { x: 0, y: 0, z: 9 };

  const latoDi = (g: number) => ((((Math.round(g / Math.PI) % 2) + 2) % 2) as 0 | 1);
  function inquadra(subito = false) {
    if (!modello) return;
    const m = cartamodelli[modello];
    const tan = Math.tan((cam.fov * Math.PI) / 360);
    const dietro = latoDi(meta ?? giro) === 1;
    if (vicino) {
      mira.x = dietro ? 0 : posX(modello, posizione) * 0.75;
      mira.y = dietro ? m.stampa.cima - 0.45 : m.scritta.y;
      const semi = dietro ? 0.95 : 0.5;
      mira.z = semi / (tan * Math.min(1, cam.aspect)) + 0.5;
    } else {
      mira.x = 0;
      // Sotto resta lo spazio per i comandi: 76 px, qualunque sia l'altezza del riquadro.
      const sotto = Math.min(0.3, 76 / (canvas.clientHeight || 600)), sopra = 0.04;
      const alto = (m.inquadra.alto - m.inquadra.basso) / (1 - sotto - sopra);
      const z = Math.max(alto / 2 / tan, (m.inquadra.x + 0.06) / (tan * cam.aspect));
      mira.y = (m.inquadra.alto + m.inquadra.basso) / 2 - (sotto - sopra) * z * tan;
      mira.z = z + 0.45;
    }
    if (subito || fermo) Object.assign(occhio, mira);
    ridisegna();
  }

  function passo(t: number) {
    raf = 0;
    if (morta) return;
    const dt = Math.min(0.032, prima ? (t - prima) / 1000 : 0.016);
    prima = t;
    let attivo = false;
    if (meta !== null) {
      // Molla: parte sempre dall'angolo e dalla velocità attuali, quindi si può interrompere.
      const w = 7.5, z = 0.82;
      for (let k = 0; k < 4; k++) {
        const h = dt / 4;
        vel += (-w * w * (giro - meta) - 2 * z * w * vel) * h;
        giro += vel * h;
      }
      if (Math.abs(giro - meta) < 0.0008 && Math.abs(vel) < 0.004) {
        giro = meta;
        vel = 0;
      } else attivo = true;
    }
    const k = 1 - Math.exp(-dt * 8);
    for (const a of ["x", "y", "z"] as const) {
      const d = mira[a] - occhio[a];
      if (Math.abs(d) > 0.0015) {
        occhio[a] += d * k;
        attivo = true;
      } else occhio[a] = mira[a];
    }
    if (attivo || sporco) {
      sporco = false;
      capo.rotation.y = giro;
      capo.rotation.z = Math.max(-0.05, Math.min(0.05, -vel * 0.006));
      cam.position.set(occhio.x, occhio.y, occhio.z);
      r.render(scena, cam);
    }
    if (attivo) richiedi();
    else prima = 0;
  }
  function richiedi() {
    if (!raf && !morta) raf = requestAnimationFrame(passo);
  }
  function ridisegna() {
    sporco = true;
    richiedi();
  }

  const misura = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    r.setPixelRatio(Math.min(2, devicePixelRatio));
    r.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    inquadra(true);
  });
  misura.observe(canvas);

  function posX(m: Modello, p: Posizione) {
    return p === "centro" ? 0 : cartamodelli[m].scritta.x * (p === "destra" ? 1 : -1);
  }
  function scrivi(a: Aspetto, fam: string, peso: number) {
    const { x } = scritta;
    const { width: W, height: H } = x.canvas;
    x.clearRect(0, 0, W, H);
    const testo = (a.stile === "stampatello" ? a.frase.toLocaleUpperCase("it") : a.frase).trim();
    if (testo) {
      const D = PETTO.densita, largo = SCRITTA * D, tetto = (a.stile === "matita" ? 0.125 : 0.1) * D;
      x.font = `${peso} 100px ${fam}`;
      // Tra una, due e tre righe tiene quella che permette lettere più grandi, a parità la più corta.
      let scelta = { r: [testo], corpo: 0 };
      for (const n of [1, 2, 3]) {
        const q = righe(x, testo, n);
        if (!q) continue;
        const corpo = Math.min(tetto, (largo / q.w) * 100);
        if (corpo > scelta.corpo * 1.08) scelta = { r: q.r, corpo };
      }
      x.font = `${peso} ${scelta.corpo}px ${fam}`;
      x.fillStyle = a.stile === "matita" ? "#d4281b" : a.inchiostro;
      x.textAlign = "center";
      x.textBaseline = "middle";
      const cx = (posX(a.modello, a.posizione) - PETTO.x0) * D, cy = (PETTO.y1 - cartamodelli[a.modello].scritta.y) * D;
      const salto = scelta.corpo * (a.stile === "matita" ? 0.84 : 0.88);
      scelta.r.forEach((q, i) => x.fillText(q, cx, cy + (i - (scelta.r.length - 1) / 2) * salto));
    }
    scritta.t.needsUpdate = true;
  }

  let turno = 0;
  /** Applica modello, colori e stampe tutti nello stesso fotogramma: finché manca qualcosa resta la maglietta di prima. */
  async function vesti(a: Aspetto) {
    const mio = ++turno;
    const stile = getComputedStyle(document.documentElement);
    const fam = stile.getPropertyValue(a.stile === "matita" ? "--font-matita" : "--font-titoli").trim();
    const peso = a.stile === "matita" ? 400 : 800;
    const [forma, img] = await Promise.all([
      caricaForma(a.modello),
      immagine(a.foto).catch(() => null),
      document.fonts.load(`${peso} 80px ${fam.split(",")[0]}`, a.frase || "A").catch(() => null),
    ]);
    if (mio !== turno || morta) return;
    for (const { x } of tele) {
      x.fillStyle = a.tinta;
      x.fillRect(0, 0, TELA, TELA);
      cuciture(x, a.modello);
    }
    scrivi(a, fam, peso);
    if (img) {
      const s = cartamodelli[a.modello].stampa;
      const k = Math.min(s.largo / img.naturalWidth, s.alto / img.naturalHeight);
      const w = px(img.naturalWidth * k), h = px(img.naturalHeight * k);
      tele[1].x.drawImage(img, (TELA - w) / 2, TELA / 2 - px(s.cima), w, h);
    }
    tele.forEach(({ t }) => (t.needsUpdate = true));
    mat.costina.color.set(a.tinta).multiplyScalar(0.97);
    mat.risvolti.color.set(a.tinta).multiplyScalar(0.94);
    const primaVolta = modello === null;
    if (img) proporzione = img.naturalWidth / img.naturalHeight;
    for (const k of Object.keys(pezzi) as (keyof Forma)[]) pezzi[k].geometry = forma[k];
    capo.visible = true;
    modello = a.modello;
    posizione = a.posizione;
    inquadra(primaVolta);
  }

  return {
    vesti,
    /** 0 = davanti, 1 = dietro. */
    mostra(lato: 0 | 1) {
      const base = Math.round(giro / Math.PI);
      const n = latoDi(giro) === lato ? base : base + (vel < 0 ? -1 : 1);
      meta = n * Math.PI;
      if (fermo || !capo.visible) {
        giro = meta;
        vel = 0;
      }
      inquadra();
    },
    /** Dove si trova sullo schermo la foto stampata sul retro. */
    riquadroFoto() {
      const s = cartamodelli[modello ?? "oversize"].stampa, w = Math.min(s.largo, s.alto * proporzione), h = w / proporzione, b = canvas.getBoundingClientRect();
      cam.position.set(mira.x, mira.y, mira.z);
      cam.updateMatrixWorld();
      const [a, z] = [[-w / 2, s.cima], [w / 2, s.cima - h]].map(([x, y]) => new THREE.Vector3(x, y, 0.45).project(cam));
      return new DOMRect(b.left + ((a.x + 1) / 2) * b.width, b.top + ((1 - a.y) / 2) * b.height, ((z.x - a.x) / 2) * b.width, ((a.y - z.y) / 2) * b.height);
    },
    avvicina(v: boolean) {
      vicino = v;
      inquadra();
    },
    afferra() {
      meta = null;
      vel = 0;
      return giro;
    },
    trascina(g: number) {
      giro = g;
      ridisegna();
    },
    lascia(v: number): 0 | 1 {
      vel = fermo ? 0 : Math.max(-22, Math.min(22, v));
      meta = Math.round((giro + proietta(vel, 0.997)) / Math.PI) * Math.PI;
      if (fermo) giro = meta;
      inquadra();
      return latoDi(meta);
    },
    distruggi() {
      morta = true;
      cancelAnimationFrame(raf);
      misura.disconnect();
      Object.values(mat).forEach((m) => m.dispose());
      [...tele, scritta].forEach(({ t }) => t.dispose());
      jersey.dispose();
      coste.dispose();
      r.dispose();
    },
  };
}
export type Scena = Awaited<ReturnType<typeof creaScena>>;
