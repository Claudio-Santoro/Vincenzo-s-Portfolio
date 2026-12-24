import type { Metadata, Viewport } from "next";
import { Covered_By_Your_Grace, Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { Fondo } from "@/components/Fondo";
import { Testata } from "@/components/Testata";
import { Visore } from "@/components/Visore";
import { sito } from "@/lib/sito";
import "./globals.css";

const testo = Sofia_Sans({ subsets: ["latin"], variable: "--font-testo" });
const titoli = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-titoli-caricato" });
const matita = Covered_By_Your_Grace({ subsets: ["latin"], weight: "400", variable: "--font-matita-caricato", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(sito),
  title: { default: "Vincenzo Santoro, fotografo in Sicilia", template: "%s | Vincenzo Santoro" },
  description: "Fotografie su pellicola di feste, strade e mare. Ogni foto in vendita diventa una stampa o una maglietta.",
  openGraph: { type: "website", locale: "it_IT", siteName: "Vincenzo Santoro", images: [{ url: "/foto/sant-agata-og.jpg", width: 1200, height: 630, alt: "Sant'Agata dall'alto" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#f1f5f4", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${testo.variable} ${titoli.variable} ${matita.variable}`}>
      <body>
        <a href="#contenuto" className="tasto fixed top-2 left-2 z-50 -translate-y-24 focus:translate-y-0">Vai al contenuto</a>
        <Visore>
          <Testata />
          <main id="contenuto">{children}</main>
          <Fondo />
        </Visore>
      </body>
    </html>
  );
}
