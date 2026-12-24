// Genera public/maglietta-<modello>.bin, le magliette 3D del configuratore.
// Dal cartamodello (src/lib/cartamodelli.json) si ricava una mesh piatta, poi la si gonfia come una membrana:
// bloccata sulle cuciture laterali, libera su collo, maniche e orlo.
import Delaunator from "delaunator";
import fs from "node:fs";

const PASSO = 0.036;
const modelli = JSON.parse(fs.readFileSync("src/lib/cartamodelli.json", "utf8"));
const bez = (a, c, b, n) => Array.from({ length: n }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
const liscio = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const scarto = (a, b) => [0, 1, 2].map((k) => a[k] - b[k]);

/** Il contorno del pannello. `tipo` segna i bordi liberi: c = collo, m = manica, h = orlo. */
function contorno(m, collo) {
  const COLLO = [m.colloX, m.colloY], n = (a, b) => Math.max(8, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / PASSO));
  const pezzi = [
    ["c", [0, collo], [m.colloX * 0.82, collo], COLLO],
    ["", COLLO, m.spallaC, m.spalla],
    ["", m.spalla, m.manicaC, m.manicaFuori],
    ["m", m.manicaFuori, m.manicaOrloC, m.manicaDentro],
    ["", m.manicaDentro, m.ascellaC, m.ascella],
    ["", m.ascella, m.fiancoC, m.orlo],
    ["h", m.orlo, m.orloC, [0, m.orloCentro]],
  ];
  const destra = pezzi.flatMap(([tipo, a, c, b], z) =>
    bez(a, c, b, n(a, b)).map((q, i) => ({ x: q[0], y: q[1], fisso: !tipo || (i === 0 && z > 0), tipo: tipo || (i === 0 && z > 0 ? pezzi[z - 1][0] : "") })),
  );
  destra.push({ x: 0, y: m.orloCentro, fisso: false, tipo: "h" });
  return [...destra, ...destra.filter((q) => q.x > 1e-6).reverse().map((q) => ({ ...q, x: -q.x }))];
}
function dentro(c, x, y) {
  let d = false;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) if (c[i].y > y !== c[j].y > y && x < ((c[j].x - c[i].x) * (y - c[i].y)) / (c[j].y - c[i].y) + c[i].x) d = !d;
  return d;
}
function distanza(c, x, y, chiuso = true) {
  let m = 9;
  for (let i = chiuso ? 0 : 1, j = chiuso ? c.length - 1 : 0; i < c.length; j = i++) {
    const dx = c[i].x - c[j].x, dy = c[i].y - c[j].y;
    const t = Math.max(0, Math.min(1, ((x - c[j].x) * dx + (y - c[j].y) * dy) / (dx * dx + dy * dy || 1)));
    m = Math.min(m, Math.hypot(x - c[j].x - t * dx, y - c[j].y - t * dy));
  }
  return m;
}

/** Pieghe morbide: tensione dalle ascelle, caduta verso l'orlo, maniche che si appoggiano. */
function pieghe(m, giro, x, y, lato) {
  const p = m.pieghe, ax = Math.abs(x), s = Math.sign(x) || 1, fase = lato * 2.1 + (s > 0 ? 0 : 0.9);
  let z = 0;
  const dx = ax - m.ascella[0], dy = y - m.ascella[1], r = Math.hypot(dx, dy), a = Math.atan2(dy, -dx);
  z += p.ascella * Math.sin(a * 6.2 + fase + r * 1.8) * liscio(0.03, 0.22, r) * (1 - liscio(0.25, 0.95, r)) * liscio(1.45, 0.4, Math.abs(a)) * (ax < m.ascella[0] ? 1 : 0.4);
  const giu = liscio(m.ascella[1] + 0.1, m.orloCentro, y);
  z += p.caduta * giu * Math.sin(x * p.onde + 0.7 * Math.sin(y * 1.3 + lato) + lato * 1.7 + 0.5);
  z += p.caduta * 0.35 * giu * Math.sin(x * p.onde * 2.3 - y * 0.8 + lato * 3);
  z += p.grinze * Math.sin(x * 3.1 + y * 4.1 + lato * 3) * Math.sin(y * 2.9 - x * 1.7 + lato);
  // Manica: due pieghe lunghe che scendono dal giro verso l'orlo.
  const manica = liscio(m.ascella[0] - 0.05, m.ascella[0] + 0.2, ax);
  z += 0.02 * manica * Math.sin((ax * 0.85 + y * 0.55) * 11 + fase * 1.6);
  // Il giromanica tira la stoffa verso l'interno: un solco appena visibile.
  z -= 0.024 * Math.exp(-((distanza(giro, ax, y, false) / 0.038) ** 2));
  return z;
}

function pannello(m, collo, lato) {
  const c = contorno(m, collo);
  const giro = [...bez(m.spalla, m.giroC, m.ascella, 24), m.ascella].map(([x, y]) => ({ x, y }));
  const punti = c.map((q) => ({ ...q }));
  // Vicino al bordo la membrana sale ripida: due file di punti in più tengono pulito il profilo.
  const versoDentro = c.map((q, i) => {
    const a = c[(i + c.length - 1) % c.length], b = c[(i + 1) % c.length], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const n = [(b.y - a.y) / l, -(b.x - a.x) / l];
    return dentro(c, q.x + n[0] * 0.004, q.y + n[1] * 0.004) ? n : [-n[0], -n[1]];
  });
  c.forEach((q, i) => {
    for (const d of [0.006, 0.017]) {
      const x = q.x + versoDentro[i][0] * d, y = q.y + versoDentro[i][1] * d;
      if (dentro(c, x, y) && distanza(c, x, y) > d * 0.8) punti.push({ x, y });
    }
  });
  let riga = 0;
  for (let y = -1.9; y < 1.4; y += PASSO * 0.866, riga++)
    for (let x = -1.9 + (riga % 2) * PASSO * 0.5; x < 1.9; x += PASSO) if (dentro(c, x, y) && distanza(c, x, y) > PASSO * 0.8) punti.push({ x, y });
  const d = Delaunator.from(punti, (p) => p.x, (p) => p.y);
  const tri = [];
  for (let i = 0; i < d.triangles.length; i += 3) {
    const t = [d.triangles[i], d.triangles[i + 1], d.triangles[i + 2]];
    if (dentro(c, t.reduce((s, k) => s + punti[k].x, 0) / 3, t.reduce((s, k) => s + punti[k].y, 0) / 3)) tri.push(t);
  }
  // Membrana: laplaciano con pesi cotangente, -Δh = 1.
  const N = punti.length, vic = Array.from({ length: N }, () => new Map()), area = new Float64Array(N);
  for (const t of tri) {
    const A = Math.abs((punti[t[1]].x - punti[t[0]].x) * (punti[t[2]].y - punti[t[0]].y) - (punti[t[2]].x - punti[t[0]].x) * (punti[t[1]].y - punti[t[0]].y)) / 2;
    for (let k = 0; k < 3; k++) {
      const o = t[k], i = t[(k + 1) % 3], j = t[(k + 2) % 3];
      const ux = punti[i].x - punti[o].x, uy = punti[i].y - punti[o].y, vx = punti[j].x - punti[o].x, vy = punti[j].y - punti[o].y;
      const w = Math.max(0.01, (ux * vx + uy * vy) / Math.max(1e-6, Math.abs(ux * vy - uy * vx)) / 2);
      vic[i].set(j, (vic[i].get(j) ?? 0) + w);
      vic[j].set(i, (vic[j].get(i) ?? 0) + w);
      area[o] += A / 3;
    }
  }
  const h = new Float64Array(N);
  for (let it = 0; it < 2500; it++)
    for (let i = 0; i < N; i++) {
      if (punti[i].fisso) continue;
      let s = area[i], w = 0;
      for (const [j, p] of vic[i]) { s += p * h[j]; w += p; }
      if (w) h[i] += 1.85 * (s / w - h[i]);
    }
  const segno = lato ? -1 : 1;
  const pos = punti.map((p, i) => {
    const base = Math.sqrt(Math.max(0, 2 * h[i])) * m.profondita * (lato ? 1.06 : 1);
    return [p.x, p.y, segno * (base + pieghe(m, giro, p.x, p.y, lato) * Math.min(1, base / 0.16))];
  });
  const ordinati = tri.map(([a, b, e]) => {
    const n = (punti[b].x - punti[a].x) * (punti[e].y - punti[a].y) - (punti[e].x - punti[a].x) * (punti[b].y - punti[a].y);
    return n > 0 !== !!lato ? [a, b, e] : [a, e, b];
  });

  // Risvolto: orlo e maniche girano verso l'interno, così il bordo ha uno spessore.
  const risvolto = { pos: [], tri: [] };
  for (let i = 0; i < c.length; i++) {
    const j = (i + 1) % c.length;
    if (!c[i].tipo || c[i].tipo === "c" || c[i].tipo !== c[j].tipo || Math.hypot(c[i].x - c[j].x, c[i].y - c[j].y) > 0.1) continue;
    const base = risvolto.pos.length;
    for (const k of [i, j]) {
      const [x, y, z] = pos[k], n = versoDentro[k], g = Math.min(1, Math.abs(z) / 0.05);
      for (const [su, sp] of [[0, 0], [-0.007, 0.008], [-0.004, 0.02], [0.012, 0.026], [0.11, 0.028]]) risvolto.pos.push([x + n[0] * su, y + n[1] * su, z - segno * sp * g]);
    }
    for (let k = 0; k < 4; k++) risvolto.tri.push([base + k, base + k + 5, base + k + 1], [base + k + 5, base + k + 6, base + k + 1]);
  }
  const orlo = c.map((q, i) => ({ q, i })).filter(({ q }) => q.tipo === "c" || (Math.abs(Math.abs(q.x) - m.colloX) < 1e-6 && Math.abs(q.y - m.colloY) < 1e-6)).sort((a, b) => a.q.x - b.q.x).map(({ i }) => pos[i]);
  return { pos, tri: ordinati, orlo, risvolto };
}

/** Costina del collo: un anello che segue i due scolli e sale verso l'interno. */
function costina(m, davanti, dietro) {
  const grezzo = [...davanti.orlo, ...dietro.orlo.slice(1, -1).reverse()];
  // Punti equidistanti, poi una passata di media: la costina gira senza spigoli.
  const lung = [0];
  grezzo.forEach((p, i) => lung.push(lung[i] + Math.hypot(...scarto(grezzo[(i + 1) % grezzo.length], p))));
  const N = 144, tot = lung.at(-1);
  const giro = Array.from({ length: N }, (_, i) => {
    const s = (i / N) * tot;
    let k = 0;
    while (lung[k + 1] < s) k++;
    const t = (s - lung[k]) / (lung[k + 1] - lung[k] || 1), a = grezzo[k], b = grezzo[(k + 1) % grezzo.length];
    return a.map((v, q) => v + (b[q] - v) * t);
  });
  const morbido = giro.map((_, i) => [0, 1, 2].map((k) => [-3, -2, -1, 0, 1, 2, 3].reduce((s, d) => s + giro[(i + d + N) % N][k], 0) / 7));
  const zs = giro.map((p) => p[2]), centro = [0, m.colloY + 0.12, (Math.max(...zs) + Math.min(...zs)) / 2];
  const profilo = [[-0.02, 0.004], [-0.01, 0.017], [0.02, 0.024], [0.055, 0.025], [m.costina - 0.02, 0.022], [m.costina, 0.012], [m.costina - 0.004, -0.004], [m.costina - 0.05, -0.008]];
  const out = { pos: [], uv: [], tri: [] };
  morbido.forEach((p, i) => {
    const v = scarto(centro, p), l = Math.hypot(...v), n = v.map((q) => q / l);
    const f = [p[0], 0, p[2] - centro[2]], lf = Math.hypot(...f) || 1;
    profilo.forEach(([su, sp], k) => {
      out.pos.push([0, 1, 2].map((q) => p[q] + n[q] * su + (f[q] / lf) * sp));
      out.uv.push([i / N, k / profilo.length]);
    });
  });
  const F = profilo.length;
  for (let i = 0; i < N; i++) for (let f = 0; f < F - 1; f++) {
    const a = i * F + f, b = ((i + 1) % N) * F + f;
    out.tri.push([a, b, a + 1], [b, b + 1, a + 1]);
  }
  return out;
}

for (const [nome, m] of Object.entries(modelli)) {
  const davanti = pannello(m, m.colloDavanti, 0), dietro = pannello(m, m.colloDietro, 1);
  const base = davanti.risvolto.pos.length;
  const risvolti = { pos: [...davanti.risvolto.pos, ...dietro.risvolto.pos], tri: [...davanti.risvolto.tri, ...dietro.risvolto.tri.map((t) => t.map((v) => v + base))] };
  const parti = [davanti, dietro, costina(m, davanti, dietro), risvolti];
  const testa = parti.flatMap((p) => [p.pos.length, p.tri.length]);
  const indici = (t) => { const a = new Uint16Array(t.length * 3 + ((t.length * 3) % 2)); a.set(t.flat()); return Buffer.from(a.buffer); };
  const buf = Buffer.concat([Buffer.from(new Uint32Array(testa).buffer), ...parti.flatMap((p) => [Buffer.from(new Float32Array(p.pos.flat()).buffer), indici(p.tri)])]);
  fs.writeFileSync(`public/maglietta-${nome}.bin`, buf);
  console.log(nome, testa.join(" "), `${(buf.length / 1024).toFixed(0)} KB`);
}
