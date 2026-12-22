"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FORMAS } from "@/lib/reserva";
import { operar } from "./actions";

const botao = "min-h-12 cursor-pointer rounded-xl px-5 font-semibold disabled:opacity-50 max-md:flex-1 max-md:justify-center max-md:rounded-2xl";
const cheio = `${botao} bg-[#0f766e] text-white`;
const vazado = `${botao} border border-[#0f766e] text-[#0f766e]`;

type Props = { id: number; pendente: boolean; situacao: string; podeEntrar: boolean };

export function Acoes({ id, pendente, situacao, podeEntrar }: Props) {
  const [erro, enviar, enviando] = useActionState(operar, undefined);
  const aguardando = situacao === "Aguardando check-in";
  const hospedado = situacao === "Hospedado";

  return (
    <form
      action={enviar}
      onSubmit={(e) => {
        const acao = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
        if (acao === "cancelar" && !confirm("Cancelar esta reserva?")) e.preventDefault();
      }}
      className="flex flex-col gap-4 border-t border-[#e5ebea] pt-5 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-10 max-md:gap-2.5 max-md:rounded-t-3xl max-md:bg-white max-md:px-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:pt-4 max-md:shadow-[0_-12px_30px_-16px_rgba(11,43,40,.35)]"
    >
      <input type="hidden" name="id" value={id} />
      {pendente && situacao !== "Cancelada" && (
        <div className="flex flex-wrap items-center gap-2">
          <span>Registrar pagamento:</span>
          {FORMAS.map(([valor, nome]) => (
            <button key={valor} name="acao" value={valor} disabled={enviando} className={vazado}>
              {nome}
            </button>
          ))}
        </div>
      )}
      {hospedado && pendente && <p className="text-[#a12622]">Registre o pagamento para liberar o check-out.</p>}
      {aguardando && !podeEntrar && <p className="text-[#4c5a55]">O check-in é liberado nas datas da reserva.</p>}
      <div className="flex flex-wrap gap-2.5">
        {aguardando && (
          <>
            <button name="acao" value="checkin" disabled={enviando || !podeEntrar} className={`${cheio} max-md:basis-full`}>
              Fazer check-in
            </button>
            <button name="acao" value="cancelar" disabled={enviando} className={`${botao} border border-[#a12622] text-[#a12622]`}>
              Cancelar reserva
            </button>
          </>
        )}
        {aguardando && (
          <Link href={`/reservas/${id}/editar`} className={`${vazado} flex items-center`}>
            Editar
          </Link>
        )}
        {hospedado && (
          <button name="acao" value="checkout" disabled={enviando || pendente} className={`${cheio} max-md:basis-full`}>
            Fazer check-out
          </button>
        )}
      </div>
      {erro && (
        <p role="alert" className="text-[#a12622]">
          {erro}
        </p>
      )}
    </form>
  );
}
