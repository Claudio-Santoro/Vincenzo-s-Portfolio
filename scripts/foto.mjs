// Crea le versioni web delle foto. Gli originali restano fuori dal repo.
// Uso: npm run foto -- "/percorso/FOTOVINZ"
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const origine = process.argv[2];
if (!origine) {
  console.error('Indica la cartella degli originali: npm run foto -- "/percorso/FOTOVINZ"');
  process.exit(1);
}
const { file } = JSON.parse(fs.readFileSync("scripts/foto-elenco.json", "utf8"));
const uscita = "public/foto";
fs.mkdirSync(uscita, { recursive: true });

// I CR2 contengono un JPEG a piena risoluzione nella prima IFD.
function leggiCR2(b) {
  const ifd = b.readUInt32LE(4);
  const voci = b.readUInt16LE(ifd);
  let inizio, peso, orientamento = 1;
  for (let i = 0; i < voci; i++) {
    const p = ifd + 2 + i * 12;
    const tag = b.readUInt16LE(p);
    if (tag === 0x111) inizio = b.readUInt32LE(p + 8);
    if (tag === 0x117) peso = b.readUInt32LE(p + 8);
    if (tag === 0x112) orientamento = b.readUInt16LE(p + 8);
  }
  return { dati: b.subarray(inizio, inizio + peso), gradi: { 3: 180, 6: 90, 8: 270 }[orientamento] ?? 0 };
}

// Filigrana impressa nei pixel, in basso a destra. `largo` e `margine` sono frazioni del lato lungo della foto.
const FILIGRANA = { file: "scripts/filigrana.png", largo: 0.2, margine: 0.025, forza: 0.5 };
async function filigrana(b) {
  const { width: w, height: h } = await sharp(b).metadata();
  const lungo = Math.max(w, h), L = Math.round(lungo * FILIGRANA.largo), margine = Math.round(lungo * FILIGRANA.margine), aria = Math.ceil(L * 0.03);
  const alfa = await sharp(await sharp(FILIGRANA.file).resize({ width: L }).ensureAlpha().toBuffer())
    .extend({ top: aria, bottom: aria, left: aria, right: aria, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extractChannel("alpha").toBuffer({ resolveWithObject: true });
  const { width, height } = alfa.info;
  const strato = async (background, sfoca) => {
    let a = sharp(alfa.data);
    if (sfoca) a = a.blur(sfoca);
    const maschera = await sharp(await a.linear(FILIGRANA.forza, 0).toBuffer()).extractChannel(0).raw().toBuffer();
    return sharp({ create: { width, height, channels: 3, background } }).joinChannel(maschera, { raw: { width, height, channels: 1 } }).png().toBuffer();
  };
  const posto = { left: w - margine - width + aria, top: h - margine - height + aria };
  return sharp(b).composite([
    { input: await strato("#000", Math.max(0.6, L * 0.006)), ...posto },
    { input: await strato("#fff"), ...posto },
  ]).png({ compressionLevel: 1 }).toBuffer();
}

const dati = {};
for (const [codice, nome] of Object.entries(file)) {
  const b = fs.readFileSync(path.join(origine, nome));
  let base;
  if (/\.cr2$/i.test(nome)) {
    const r = leggiCR2(b);
    base = await sharp(r.dati).rotate(r.gradi).toBuffer();
  } else {
    base = await sharp(b).rotate().toBuffer();
  }
  const { width: w, height: h } = await sharp(base).metadata();
  // I ritratti di Vincenzo in "Chi sono" (codici io-…) restano puliti.
  const segna = async (img) => (codice.startsWith("io-") ? img.png({ compressionLevel: 1 }).toBuffer() : filigrana(await img.png({ compressionLevel: 1 }).toBuffer()));
  const lati = [480, 960, 1800];
  for (const lato of lati) {
    const img = sharp(await segna(sharp(base).resize(lato, lato, { fit: "inside" })));
    await img.clone().avif({ quality: lato === 1800 ? 50 : 52, effort: 4 }).toFile(`${uscita}/${codice}-${lato}.avif`);
    if (lato !== 480) await img.clone().webp({ quality: 74 }).toFile(`${uscita}/${codice}-${lato}.webp`);
  }
  await sharp(await segna(sharp(base).resize(1200, 630, { fit: "inside" }))).resize(1200, 630, { fit: "contain", background: "#0c0d0d" }).jpeg({ quality: 80 }).toFile(`${uscita}/${codice}-og.jpg`);
  const mini = await sharp(base).resize(20, 20, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
  dati[codice] = { w, h, mini: `data:image/webp;base64,${mini.toString("base64")}` };
  console.log(codice, `${w}x${h}`);
}
fs.writeFileSync("src/data/foto-misure.json", JSON.stringify(dati, null, 1) + "\n");
