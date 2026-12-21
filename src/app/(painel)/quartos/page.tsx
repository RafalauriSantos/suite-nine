import Link from "next/link";
import { Suspense } from "react";
import { listarQuartos } from "@/lib/quartos";
import { Grade } from "./grade";

export default function Quartos() {
  return (
    <Suspense fallback={<p>Carregando…</p>}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  const { hotel, quartos } = await listarQuartos();
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[#4c5a55]">{hotel}</p>
          <h1 className="text-3xl font-bold tracking-tight">Quartos</h1>
        </div>
        <Link href="/quartos/cadastro" className="rounded-xl border border-[#0f766e] bg-white px-5 py-3 font-semibold text-[#0f766e]">
          Adicionar quarto ou mudar valor
        </Link>
      </header>
      <Grade quartos={quartos} />
    </>
  );
}
