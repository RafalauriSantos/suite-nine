"use client";

import Link from "next/link";
import { useState } from "react";

type Linha = { id: number; cliente: string; quarto: number; entrada: string; pago: boolean; situacao: string; atendente: string };

const campo = "min-h-12 rounded-xl border border-[#76898a] bg-white px-3 font-normal";

export function Tabela({ linhas }: { linhas: Linha[] }) {
  const [nome, setNome] = useState("");
  const [dia, setDia] = useState("");
  const visiveis = linhas.filter((l) => l.cliente.toLowerCase().includes(nome.trim().toLowerCase()) && (!dia || l.entrada === dia));

  return (
    <>
      <div className="flex flex-wrap gap-4">
        <label className="flex flex-[2_1_240px] flex-col gap-1.5 font-medium">
          Cliente
          <input type="search" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Buscar por nome" className={campo} />
        </label>
        <label className="flex flex-[1_1_180px] flex-col gap-1.5 font-medium">
          Data de entrada
          <input type="date" value={dia} onChange={(e) => setDia(e.target.value)} className={campo} />
        </label>
      </div>
      {!visiveis.length ? (
        <p>Nenhuma reserva encontrada.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e5ebea] bg-white">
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
      )}
    </>
  );
}
