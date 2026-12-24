/**
 * Tutto quello che Vincenzo può voler cambiare sta qui.
 *
 * DA CONFERMARE: formati, carte, cornici, colori e taglie sono proposte.
 * I prezzi sono `null`: finché restano così il sito scrive "Prezzo su richiesta".
 * Per mostrarli basta mettere un numero in euro, per esempio `prezzo: 45`.
 */
export const contatti = {
  email: "vincenzo.santoro95@gmail.com",
  /** Per esempio "https://www.instagram.com/nomeutente". Con `null` il link non compare. */
  instagram: null as string | null,
};

type Opzione = { id: string; nome: string; prezzo: number | null };

/** Misure del foglio in centimetri, lato lungo per primo. */
export const formati: (Opzione & { lungo: number; corto: number })[] = [
  { id: "30x20", nome: "30 × 20 cm", lungo: 30, corto: 20, prezzo: null },
  { id: "45x30", nome: "45 × 30 cm", lungo: 45, corto: 30, prezzo: null },
  { id: "60x40", nome: "60 × 40 cm", lungo: 60, corto: 40, prezzo: null },
];

export const carte: Opzione[] = [
  { id: "opaca", nome: "Opaca", prezzo: null },
  { id: "lucida", nome: "Lucida", prezzo: null },
];

/** `prezzo` è il supplemento sulla stampa. */
export const cornici: (Opzione & { colore: string | null })[] = [
  { id: "nessuna", nome: "Senza cornice", colore: null, prezzo: 0 },
  { id: "nera", nome: "Nera", colore: "#17181a", prezzo: null },
  { id: "bianca", nome: "Bianca", colore: "#fbfbf9", prezzo: null },
  { id: "legno", nome: "Legno", colore: "#b98d5e", prezzo: null },
];

/** Gli id corrispondono ai cartamodelli in src/lib/cartamodelli.json. */
export const modelli: (Opzione & { id: "oversize" | "cropped" })[] = [
  { id: "oversize", nome: "Oversize", prezzo: null },
  { id: "cropped", nome: "Cropped", prezzo: null },
];

/** Come si vedono guardando la maglietta: "destra" è il lato del cuore di chi la indossa. */
export const posizioni = [
  { id: "sinistra", nome: "Sinistra" },
  { id: "centro", nome: "Centro" },
  { id: "destra", nome: "Destra" },
] as const;

export const colori = [
  { id: "bianco", nome: "Bianco", tinta: "#f1f1ee", inchiostro: "#141615" },
  { id: "nero", nome: "Nero", tinta: "#1b1c1e", inchiostro: "#f3f3f0" },
  { id: "grigio", nome: "Grigio", tinta: "#a9acad", inchiostro: "#141615" },
] as const;

export const taglie = ["S", "M", "L", "XL", "XXL"] as const;

/** `foto` è l'immagine con cui la frase funziona meglio, usata come abbinamento iniziale. */
export const frasi: { testo: string; foto?: string }[] = [
  { testo: "Il bello sta dietro" },
  { testo: "Rumino, poi rispondo", foto: "mucca" },
  { testo: "Lato B sulla schiena", foto: "vinili-1" },
  { testo: "Scoglio di nascita", foto: "acitrezza" },
  { testo: "Arrugginisco bene", foto: "nave-1" },
  { testo: "Scalzo ci arrivo", foto: "206" },
  { testo: "Uno dei tanti, in bianco", foto: "sant-agata" },
  { testo: "Cala l'asso", foto: "785" },
  { testo: "Vista mare, più o meno", foto: "nave-2" },
  { testo: "Non sono sfocato, sono mosso" },
  { testo: "Esposto troppo al sole" },
  { testo: "Grana grossa" },
];
export const FRASE_MAX = 42;

export const euro = (n: number) => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(n);

/** Sotto i 180 punti per pollice una stampa vista da vicino perde dettaglio. */
export function formatiPer(f: { w: number; h: number }) {
  const lato = Math.max(f.w, f.h);
  return formati.filter((x) => lato / (x.lungo / 2.54) >= 180);
}

export function prezzoStampa(formato: string, carta: string, cornice: string) {
  const parti = [formati.find((x) => x.id === formato), carte.find((x) => x.id === carta), cornici.find((x) => x.id === cornice)];
  if (parti.some((p) => !p || p.prezzo === null)) return null;
  return parti.reduce((s, p) => s + (p!.prezzo ?? 0), 0);
}

export const esisteFormato = (id: string) => formati.some((f) => f.id === id);
