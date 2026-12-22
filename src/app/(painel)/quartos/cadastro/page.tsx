import { Suspense } from "react";
import { paraReais } from "@/lib/dinheiro";
import { listarQuartos } from "@/lib/quartos";
import { horariosDoHotel } from "@/lib/reservas";
import { exigirFuncionario } from "@/lib/sessao";
import { sair } from "../../../login/actions";
import { Diaria, Horarios, NovoQuarto } from "./formularios";

export default function Cadastro() {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Cadastro de quartos</h1>
        <form action={sair} className="md:hidden">
          <button className="min-h-11 cursor-pointer rounded-xl border border-[#a12622] px-4 font-semibold text-[#a12622]">Sair</button>
        </form>
      </div>
      <NovoQuarto />
      <Suspense fallback={<p>Carregando…</p>}>
        <Padrao />
      </Suspense>
      <Suspense fallback={<p>Carregando…</p>}>
        <Lista />
      </Suspense>
    </>
  );
}

async function Padrao() {
  const { hotel_id } = await exigirFuncionario();
  const h = await horariosDoHotel(hotel_id);
  return <Horarios entrada={h.entrada} saida={h.saida} />;
}

async function Lista() {
  const { quartos } = await listarQuartos();
  if (!quartos.length) return <p>Nenhum quarto cadastrado ainda.</p>;
  return (
    <ul className="grid max-w-4xl grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-x-8 rounded-2xl border border-[#e5ebea] bg-white px-6 py-2">
      {quartos.map((q) => (
        <Diaria key={q.id} id={q.id} numero={q.numero} valor={paraReais(q.diaria_centavos)} />
      ))}
    </ul>
  );
}
