import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfigStampa } from "@/components/ConfigStampa";

export const metadata: Metadata = { title: "Stampe fotografiche", description: "Scegli una foto di Vincenzo Santoro, il formato, la carta e la cornice, e guardala in scala su una parete." };
export default function Pagina() {
  return (
    <>
      <h1 className="pagina titolo pt-2 pb-5">Stampe</h1>
      <Suspense fallback={<div className="min-h-screen" />}>
        <ConfigStampa />
      </Suspense>
    </>
  );
}
