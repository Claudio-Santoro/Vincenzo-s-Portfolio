import type { Metadata } from "next";
import { Provino } from "@/components/Provino";

export const metadata: Metadata = { title: "Il provino: 36 foto", description: "Trentasei fotografie di Vincenzo Santoro su un solo foglio: la processione, Sant'Agata, Acitrezza, i mercati. Guardale con la lente." };
export default function Pagina() {
  return <Provino />;
}
