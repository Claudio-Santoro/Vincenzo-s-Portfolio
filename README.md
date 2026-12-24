# Vincenzo Santoro, fotografo

Sito portfolio e raccolta ordini. Next.js, export statico: la cartella `out/` si può pubblicare su qualsiasi hosting.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # crea out/
```

Prima di pubblicare imposta `NEXT_PUBLIC_SITE_URL` (per esempio `https://dominio.it`): serve alle anteprime social e alla sitemap.

## Cosa si modifica e dove

- **Prezzi, formati, taglie, frasi, contatti:** `src/data/catalogo.ts`. Con `prezzo: null` il sito scrive "Prezzo su richiesta".
- **Titoli, descrizioni, ordine delle foto:** `src/data/foto.ts`. `vendita: true` rende una foto acquistabile: usalo solo se non ci sono persone riconoscibili o se c'è il loro consenso.
- **Testo "Chi sono":** `src/components/ChiSono.tsx`.

## Aggiungere una foto

1. Aggiungi codice e nome del file in `scripts/foto-elenco.json`.
2. `npm run foto -- "/percorso/degli/originali"` crea le versioni ridotte in `public/foto`, con la filigrana `scripts/filigrana.png`. Posizione e intensità si cambiano in `scripts/foto.mjs`. Gli originali non entrano nel repo.
3. Aggiungi la voce in `src/data/foto.ts`.

`node scripts/maglietta.mjs` rigenera le magliette 3D (`public/maglietta-*.bin`) dai cartamodelli in `src/lib/cartamodelli.json`.

## Pagamenti online

Gli ordini passano da `src/lib/negozio.ts` (`Articolo`, `prezzo`, `testoOrdine`). Per aggiungere Stripe Checkout serve una funzione lato server che ricalcoli i prezzi da `catalogo.ts`; il punto da sostituire è l'invio del modulo in `src/components/Ordine.tsx`.
