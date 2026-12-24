"use client";
import { useSyncExternalStore } from "react";
import { carte, colori, cornici, esisteFormato, euro, formati, modelli, posizioni, prezzoStampa } from "@/data/catalogo";
import { esiste, trova } from "@/data/foto";
import type { Modello, Posizione } from "./scena-maglietta";

export type Stile = "stampatello" | "matita";
type Base = { id: string; foto: string; quantita: number };
export type Stampa = Base & { tipo: "stampa"; formato: string; carta: string; cornice: string };
export type Maglietta = Base & { tipo: "maglietta"; modello: Modello; posizione: Posizione; frase: string; stile: Stile; colore: string; taglia: string };
export type Articolo = Stampa | Maglietta;
type Nuovo<T> = T extends unknown ? Omit<T, "id" | "quantita"> : never;

type Stato = { cerchiate: string[]; ordine: Articolo[] };
const CHIAVE = "vincenzo-santoro";
const vuoto: Stato = { cerchiate: [], ordine: [] };
let stato: Stato | null = null;
const ascoltatori = new Set<() => void>();

function pulisci(d: Partial<Stato>): Stato {
  return {
    cerchiate: (d.cerchiate ?? []).filter(esiste),
    // Il catalogo può cambiare tra una visita e l'altra: scarta ciò che non esiste più.
    ordine: (d.ordine ?? []).filter(
      (a) => esiste(a.foto) && trova(a.foto).vendita && (a.tipo === "maglietta" ? [[modelli, a.modello], [posizioni, a.posizione], [colori, a.colore]].every(([l, id]) => (l as readonly { id: string }[]).some((x) => x.id === id)) : esisteFormato(a.formato)),
    ),
  };
}
function leggi(): Stato {
  if (stato) return stato;
  try {
    stato = pulisci(JSON.parse(localStorage.getItem(CHIAVE) ?? "{}"));
  } catch {
    stato = vuoto;
  }
  return stato;
}
function scrivi(s: Stato) {
  stato = s;
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(s));
  } catch {
    // Navigazione privata: l'ordine resta valido fino alla chiusura della pagina.
  }
  ascoltatori.forEach((f) => f());
}
function ascolta(f: () => void) {
  ascoltatori.add(f);
  const altra = (e: StorageEvent) => {
    if (e.key !== CHIAVE) return;
    stato = null;
    f();
  };
  window.addEventListener("storage", altra);
  return () => {
    ascoltatori.delete(f);
    window.removeEventListener("storage", altra);
  };
}
export const useNegozio = () => useSyncExternalStore(ascolta, leggi, () => vuoto);

export function cerchia(codice: string) {
  const s = leggi();
  const c = s.cerchiate.includes(codice) ? s.cerchiate.filter((x) => x !== codice) : [...s.cerchiate, codice];
  scrivi({ ...s, cerchiate: c });
}
export function aggiungi(a: Nuovo<Articolo>) {
  const s = leggi();
  const firma = JSON.stringify(a);
  const uguale = s.ordine.find((x) => {
    const { id: _id, quantita: _q, ...resto } = x;
    void _id;
    void _q;
    return JSON.stringify(resto) === firma;
  });
  if (uguale) return quantita(uguale.id, uguale.quantita + 1);
  scrivi({ ...s, ordine: [...s.ordine, { ...a, id: Math.random().toString(36).slice(2), quantita: 1 } as Articolo] });
}
export function quantita(id: string, n: number) {
  const s = leggi();
  scrivi({ ...s, ordine: n < 1 ? s.ordine.filter((x) => x.id !== id) : s.ordine.map((x) => (x.id === id ? { ...x, quantita: Math.min(n, 99) } : x)) });
}
export function rimetti(a: Articolo, posto: number) {
  const s = leggi();
  const o = [...s.ordine];
  o.splice(posto, 0, a);
  scrivi({ ...s, ordine: o });
}

const nome = (l: readonly { id: string; nome: string }[], id: string) => l.find((x) => x.id === id)?.nome ?? id;
export const prezzo = (a: Articolo) => (a.tipo === "maglietta" ? (modelli.find((m) => m.id === a.modello)?.prezzo ?? null) : prezzoStampa(a.formato, a.carta, a.cornice));

export function dettagli(a: Articolo): string[] {
  return a.tipo === "stampa"
    ? [nome(formati, a.formato), `Carta ${nome(carte, a.carta).toLowerCase()}`, a.cornice === "nessuna" ? "Senza cornice" : `Cornice ${nome(cornici, a.cornice).toLowerCase()}`]
    : [`Modello ${nome(modelli, a.modello).toLowerCase()}`, `Davanti: "${a.frase}"`, `Scritta ${a.stile === "matita" ? "a mano, in rosso" : "in stampatello"}, ${a.posizione === "centro" ? "al centro" : `a ${a.posizione} guardando la maglietta`}`, `${nome(colori, a.colore)}, taglia ${a.taglia}`];
}

export function testoOrdine(ordine: Articolo[], chi: string, note: string) {
  const righe = ordine.map((a, i) => {
    const f = trova(a.foto);
    const p = prezzo(a);
    return [
      `${i + 1}. ${a.tipo === "stampa" ? "Stampa" : "Maglietta"}: ${f.titolo} (file ${f.file})`,
      ...dettagli(a).map((d) => `   ${d}`),
      `   Quantità: ${a.quantita}${p === null ? "" : `, ${euro(p * a.quantita)}`}`,
    ].join("\n");
  });
  return [`Ciao Vincenzo,`, `vorrei ordinare:`, ``, righe.join("\n\n"), ...(note.trim() ? [``, `Note: ${note.trim()}`] : []), ``, `Mi confermi prezzo, tempi e spedizione?`, ``, chi.trim()].join("\n");
}
