import type { Metadata } from "next";
import { Sfoglia } from "@/components/Sfoglia";

export const metadata: Metadata = { title: "Sfoglia le 36 foto", description: "Trentasei fotografie di Vincenzo Santoro su un solo foglio: la processione, Sant'Agata, Acitrezza, i mercati. Guardale con la lente." };
export default function Pagina() {
  return <Sfoglia />;
}
