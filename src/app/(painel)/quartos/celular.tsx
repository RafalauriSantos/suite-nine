"use client";

import Link from "next/link";
import { useState } from "react";
import { paraReais } from "@/lib/dinheiro";
import type { Quarto } from "@/lib/quartos";
import { marcarLivre } from "../actions";

const cores = {
  Livre: "bg-[#d8efe4] text-[#0f5138]",
  Ocupado: "bg-[#17406d] text-white",
  Limpeza: "bg-[#f6dfa6] text-[#5c3d00]",
};
const contadores = [
  ["Livre", "Livres"],
  ["Ocupado", "Ocupados"],
  ["Limpeza", "Limpeza"],
] as const;
const acao = "block w-full cursor-pointer rounded-2xl bg-[#0f766e] p-4 text-center font-bold text-white";

/** Quartos no celular: todos numa tela só; tocar abre o painel de baixo com a ação. */
export function GradeCelular({ quartos, hotel, nome }: { quartos: Quarto[]; hotel: string; nome: string }) {
  const [filtro, setFiltro] = useState<Quarto["situacao"] | "">("");
  const [escolhido, setEscolhido] = useState<number | null>(null);
  const aberto = quartos.find((q) => q.id === escolhido);

  return (
    <div className="md:hidden">
      <header className="-mx-4 -mt-4 rounded-b-[28px] bg-[#0b2b28] px-5 pb-5 pt-6 text-white">
        <p className="text-sm text-[#a9cbc4]">{hotel}</p>
        <h1 className="text-2xl font-extrabold">Olá, {nome}</h1>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {contadores.map(([situacao, rotulo]) => (
            <button
              key={situacao}
              type="button"
              aria-pressed={filtro === situacao}
              onClick={() => setFiltro(filtro === situacao ? "" : situacao)}
              className="cursor-pointer rounded-2xl bg-white/10 p-3 text-left aria-pressed:bg-white aria-pressed:text-[#0b2b28]"
            >
              <span className="block text-3xl font-extrabold leading-none">{quartos.filter((q) => q.situacao === situacao).length}</span>
              <span className="text-xs font-semibold">{rotulo}</span>
            </button>
          ))}
        </div>
      </header>

      {!quartos.length ? (
        <Link href="/quartos/cadastro" className={`${acao} mt-5`}>
          Cadastrar o primeiro quarto
        </Link>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {quartos
              .filter((q) => !filtro || q.situacao === filtro)
              .map((q) => (
                <button
                  key={q.id}
                  type="button"
                  aria-label={`Quarto ${q.numero}, ${q.situacao}`}
                  onClick={() => setEscolhido(q.id)}
                  className={`h-16 cursor-pointer rounded-2xl text-lg font-extrabold ${cores[q.situacao]}`}
                >
                  {q.numero}
                </button>
              ))}
          </div>
          <p className="mt-3 text-center text-sm text-[#5b6b66]">Toque em um quarto para ver e agir</p>
        </>
      )}

      {aberto && (
        <div className="fixed inset-x-0 bottom-0 z-20 rounded-t-[28px] bg-white px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-18px_40px_-12px_rgba(11,43,40,.35)]">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold">Quarto {aberto.numero}</h2>
            <button type="button" onClick={() => setEscolhido(null)} className="min-h-11 cursor-pointer rounded-xl bg-[#eef3f2] px-4 font-semibold">
              Fechar
            </button>
          </div>
          <p className="mb-4 mt-1 text-[#5b6b66]">
            {aberto.situacao === "Ocupado"
              ? `${aberto.hospede} · sai ${aberto.saida} até ${aberto.hora_saida} · ${aberto.pago ? "Pago" : "Pendente"}`
              : `${aberto.situacao === "Livre" ? "Livre" : "Em limpeza"} · R$ ${paraReais(aberto.diaria_centavos)} a diária`}
          </p>
          {aberto.situacao === "Livre" && (
            <Link href={`/reservas/nova?quarto=${aberto.id}`} className={acao}>
              Reservar este quarto
            </Link>
          )}
          {aberto.situacao === "Ocupado" && (
            <Link href={`/reservas/${aberto.reserva_id}`} className={acao}>
              Ver a reserva
            </Link>
          )}
          {aberto.situacao === "Limpeza" && (
            <form action={marcarLivre}>
              <input type="hidden" name="id" value={aberto.id} />
              <button className={acao}>Marcar como livre</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
