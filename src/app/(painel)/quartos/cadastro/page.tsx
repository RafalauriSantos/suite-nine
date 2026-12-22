import { Suspense } from "react";
import { paraReais } from "@/lib/dinheiro";
import { listarQuartos } from "@/lib/quartos";
import { horariosDoHotel } from "@/lib/reservas";
import { exigirFuncionario } from "@/lib/sessao";
import { Diaria, Horarios, NovoQuarto } from "./formularios";

export default function Cadastro() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Cadastro de quartos</h1>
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
