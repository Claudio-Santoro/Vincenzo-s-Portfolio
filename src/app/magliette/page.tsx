import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfigMaglietta } from "@/components/ConfigMaglietta";

export const metadata: Metadata = { title: "Magliette con foto", description: "Componi la maglietta: una foto di Vincenzo Santoro sulla schiena e una frase sul davanti, scelta da te." };
export default function Pagina() {
  return (
    <>
      <h1 className="pagina titolo pt-2 pb-5">Magliette</h1>
      <Suspense fallback={<div className="min-h-screen" />}>
        <ConfigMaglietta />
      </Suspense>
    </>
  );
}
