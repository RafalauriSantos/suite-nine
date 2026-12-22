"use client";

import Link from "next/link";
import { useState } from "react";

type Linha = {
  id: number;
  cliente: string;
  quarto: number;
  entrada: string;
  saida: string;
  hoje: boolean;
  proxima: boolean;
  pago: boolean;
  situacao: string;
  atendente: string;
};

const curta = (data: string) => data.split("-").reverse().slice(0, 2).join("/");

const campo = "min-h-12 rounded-xl border border-[#76898a] bg-white px-3 font-normal";

export function Tabela({ linhas }: { linhas: Linha[] }) {
  const [nome, setNome] = useState("");
  const [dia, setDia] = useState("");
  const [periodo, setPeriodo] = useState<"Todas" | "Hoje" | "Próximas">("Todas");
  const visiveis = linhas.filter(
    (l) =>
      l.cliente.toLowerCase().includes(nome.trim().toLowerCase()) &&
      (!dia || l.entrada === dia) &&
      (periodo === "Todas" || (periodo === "Hoje" ? l.hoje : l.proxima)),
  );

  return (
    <>
      <div className="flex flex-wrap gap-4">
        <label className="flex flex-[2_1_240px] flex-col gap-1.5 font-medium">
          Cliente
          <input type="search" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Buscar por nome" className={campo} />
        </label>
        <div className="flex w-full gap-2 md:hidden">
          {(["Todas", "Hoje", "Próximas"] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={periodo === p}
              onClick={() => setPeriodo(p)}
              className="min-h-11 cursor-pointer rounded-full bg-white px-4 font-bold aria-pressed:bg-[#0b2b28] aria-pressed:text-white"
            >
              {p}
            </button>
          ))}
        </div>
        <label className="flex flex-[1_1_180px] flex-col gap-1.5 font-medium max-md:hidden">
          Data de entrada
          <input type="date" value={dia} onChange={(e) => setDia(e.target.value)} className={campo} />
        </label>
      </div>
      {!visiveis.length ? (
        <p>Nenhuma reserva encontrada.</p>
      ) : (
        <>
        <ul className="flex flex-col gap-2.5 md:hidden">
          {visiveis.map((l) => (
            <li key={l.id}>
              <Link href={`/reservas/${l.id}`} className="flex items-center gap-3.5 rounded-3xl bg-white p-3.5">
                <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-[#e2f3f0] text-lg font-extrabold text-[#0b5d56]">{l.quarto}</span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate">{l.cliente}</strong>
                  <span className="text-sm text-[#5b6b66]">
                    {curta(l.entrada)} a {curta(l.saida)} · {l.situacao}
                  </span>
                </span>
                <span className={`shrink-0 rounded-xl px-2.5 py-1.5 text-xs font-bold ${l.pago ? "bg-[#d8efe4] text-[#0f5138]" : "bg-[#f6dfa6] text-[#5c3d00]"}`}>{l.pago ? "Pago" : "Pendente"}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="overflow-x-auto rounded-2xl border border-[#e5ebea] bg-white max-md:hidden">
          <table className="w-full min-w-[720px] border-collapse [&_td]:border-t [&_td]:border-[#e5ebea] [&_td]:p-3.5 [&_th]:p-3.5 [&_th]:text-left">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Quarto</th>
                <th>Entrada</th>
                <th>Pagamento</th>
                <th>Situação</th>
                <th>Atendido por</th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((l) => (
                <tr key={l.id}>
                  <td>
                    <Link href={`/reservas/${l.id}`} className="font-semibold text-[#0f766e] underline">
                      {l.cliente}
                    </Link>
                  </td>
                  <td>{l.quarto}</td>
                  <td>{l.entrada.split("-").reverse().join("/")}</td>
                  <td>{l.pago ? "Pago" : "Pendente"}</td>
                  <td>{l.situacao}</td>
                  <td>{l.atendente}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </>
  );
}
