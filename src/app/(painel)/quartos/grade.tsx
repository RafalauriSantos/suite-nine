"use client";

import Link from "next/link";
import { useState } from "react";
import { paraReais } from "@/lib/dinheiro";
import type { Quarto } from "@/lib/quartos";
import { marcarLivre } from "../actions";

const cores = {
  Livre: "bg-[#d9eee3] text-[#14503c]",
  Ocupado: "bg-[#17406d] text-white",
  Limpeza: "bg-[#f6dfa6] text-[#5c3d00]",
};
const filtros = ["Todos", "Livre", "Ocupado", "Limpeza"] as const;

export function Grade({ quartos }: { quartos: Quarto[] }) {
  const [filtro, setFiltro] = useState<(typeof filtros)[number]>("Todos");
  const doFiltro = (f: (typeof filtros)[number]) => quartos.filter((q) => f === "Todos" || q.situacao === f);

  if (!quartos.length)
    return (
      <p>
        Nenhum quarto cadastrado.{" "}
        <Link href="/quartos/cadastro" className="font-semibold text-[#0f766e] underline">
          Cadastrar o primeiro
        </Link>
      </p>
    );

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {filtros.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filtro === f}
            onClick={() => setFiltro(f)}
            className="min-h-11 cursor-pointer rounded-full border border-[#9aa8a3] bg-white px-4 aria-pressed:bg-[#0b2b28] aria-pressed:text-white"
          >
            {f} · {doFiltro(f).length}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
        {doFiltro(filtro).map((q) => (
          <article key={q.id} className="flex flex-col gap-2.5 rounded-2xl border border-[#e5ebea] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-2xl font-bold">{q.numero}</h2>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${cores[q.situacao]}`}>{q.situacao}</span>
            </div>
            <p className="text-[#4c5a55]">R$ {paraReais(q.diaria_centavos)} / diária</p>
            {q.situacao === "Ocupado" && (
              <>
                <p className="text-sm">
                  {q.hospede} · sai {q.saida} até {q.hora_saida} · {q.pago ? "Pago" : "Pendente"}
                </p>
                <Link href={`/reservas/${q.reserva_id}`} className="flex min-h-11 items-center justify-center rounded-xl border border-[#0f766e] font-semibold text-[#0f766e]">
                  Ver reserva
                </Link>
              </>
            )}
            {q.situacao === "Livre" && (
              <Link href={`/reservas/nova?quarto=${q.id}`} className="flex min-h-11 items-center justify-center rounded-xl border border-[#0f766e] font-semibold text-[#0f766e]">
                Reservar
              </Link>
            )}
            {q.situacao === "Limpeza" && (
              <form action={marcarLivre}>
                <input type="hidden" name="id" value={q.id} />
                <button className="min-h-11 w-full cursor-pointer rounded-xl border border-[#0f766e] font-semibold text-[#0f766e]">
                  Marcar como livre
                </button>
              </form>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
