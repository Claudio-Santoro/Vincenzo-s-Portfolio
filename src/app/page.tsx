import { Apertura } from "@/components/Apertura";
import { ChiSono } from "@/components/ChiSono";
import { Negozio } from "@/components/Negozio";
import { Processione } from "@/components/Processione";

export default function Home() {
  return (
    <>
      <Apertura />
      <Processione />
      <Negozio />
      <ChiSono />
    </>
  );
}
