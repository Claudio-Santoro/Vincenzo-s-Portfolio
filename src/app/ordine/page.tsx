import type { Metadata } from "next";
import { Ordine } from "@/components/Ordine";

export const metadata: Metadata = { title: "Il tuo ordine", robots: { index: false } };
export default function Pagina() {
  return (
    <>
      <h1 className="pagina titolo pt-4 pb-8">Il tuo ordine</h1>
      <Ordine />
    </>
  );
}
