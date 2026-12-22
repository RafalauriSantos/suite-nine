import { notFound } from "next/navigation";
import { Suspense } from "react";
import { paraReais } from "@/lib/dinheiro";
import { hoje } from "@/lib/hoje";
import { aDevolver, contarNoites, FORMAS, noPeriodo, situacao } from "@/lib/reserva";
import { buscarReservas } from "@/lib/reservas";
import { Voltar } from "../../../voltar";
import { Acoes } from "./acoes";

const curta = (data: string) => data.split("-").reverse().join("/");

export default function Detalhe({ params }: PageProps<"/reservas/[id]">) {
  return (
    <Suspense fallback={<p>Carregando…</p>}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: Pick<PageProps<"/reservas/[id]">, "params">) {
  const id = Number((await params).id);
  const [r] = Number.isInteger(id) && id > 0 && id <= 2_147_483_647 ? await buscarReservas(id) : [];
  if (!r) notFound();

  const noites = contarNoites(r.entrada, r.saida);
  const devolver = aDevolver(r);
  const forma = FORMAS.find(([valor]) => valor === r.forma_pagamento)?.[1];
  const linhas = [
    ["Cliente", r.cliente],
    ["Telefone", r.telefone],
    ["Período", `${curta(r.entrada)} a ${curta(r.saida)} (${noites} ${noites === 1 ? "diária" : "diárias"})`],
    ["Horários", `Entra a partir de ${r.hora_entrada} · sai até ${r.hora_saida}`],
    ["Total", `R$ ${paraReais(r.diaria_centavos * noites)}`],
    ["Pagamento", r.valor_pago_centavos ? `Pago (${forma}): R$ ${paraReais(r.valor_pago_centavos)}` : "Pendente"],
    ["Atendido por", `${r.atendente} · ${r.quando}`],
    ["Situação", situacao(r)],
  ];

  return (
    <>
      <div className="flex items-center gap-2">
        <Voltar para="/reservas" />
        <h1 className="text-xl font-bold tracking-tight md:text-3xl">
          Reserva<span className="max-md:hidden"> · quarto {r.quarto}</span>
        </h1>
      </div>
      <section className="rounded-3xl bg-[#0b2b28] p-5 text-white md:hidden">
        <div className="flex items-center justify-between gap-3">
          <span className="text-4xl font-extrabold leading-none">{r.quarto}</span>
          <span className="rounded-2xl bg-[#f2c265] px-3.5 py-1.5 text-sm font-bold text-[#0b2b28]">{situacao(r)}</span>
        </div>
        <p className="mt-3 text-xl font-bold">{r.cliente}</p>
        <p className="text-[#a9cbc4]">{r.telefone}</p>
      </section>
      <div className="flex max-w-2xl flex-col gap-5 rounded-2xl border border-[#e5ebea] bg-white p-5 max-md:mb-56 md:p-7">
        <dl className="grid grid-cols-[130px_minmax(0,1fr)] gap-3.5">
          {linhas.map(([nome, valor]) => (
            <div key={nome} className={["Cliente", "Telefone", "Situação"].includes(nome) ? "contents max-md:hidden" : "contents"}>
              <dt className="text-[#4c5a55]">{nome}</dt>
              <dd className="font-medium">{valor}</dd>
            </div>
          ))}
        </dl>
        {devolver > 0 && (
          <p role="status" className="rounded-xl bg-[#f6dfa6] p-3 font-semibold text-[#5c3d00]">
            Devolver R$ {paraReais(devolver)} ao cliente.
          </p>
        )}
        <Acoes id={r.id} pendente={!r.valor_pago_centavos} situacao={situacao(r)} podeEntrar={noPeriodo(r, hoje())} />
      </div>
    </>
  );
}
