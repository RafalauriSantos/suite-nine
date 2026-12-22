"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { paraReais } from "@/lib/dinheiro";
import type { QuartoReservavel } from "@/lib/reservas";
import { contarNoites, FORMAS } from "@/lib/reserva";
import { editar, reservar } from "./actions";

const campo = "min-h-12 w-full min-w-0 rounded-xl border border-[#76898a] bg-white px-3 font-normal";
const rotulo = "flex flex-col gap-1.5 font-medium";

const diaSeguinte = (data: string) => {
  const d = new Date(`${data}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

export type ReservaEditada = {
  id: number;
  nome: string;
  telefone: string;
  quarto: string;
  entrada: string;
  saida: string;
  forma: string;
  pago: boolean;
  horaEntrada: string;
  horaSaida: string;
};

type Props = { quartos: QuartoReservavel[]; atendente: string; hoje: string; inicial: string; horarios: { entrada: string; saida: string }; edicao?: ReservaEditada };

export function Formulario({ quartos, atendente, hoje, inicial, horarios, edicao }: Props) {
  const [resultado, enviar, enviando] = useActionState(edicao ? editar : reservar, undefined);
  const [entrada, setEntrada] = useState(edicao?.entrada ?? hoje);
  const [saida, setSaida] = useState(edicao?.saida ?? diaSeguinte(hoje));
  const [escolhido, setEscolhido] = useState(edicao?.quarto ?? inicial);
  const minimo = edicao && edicao.entrada < hoje ? edicao.entrada : hoje;

  // limpa o cliente depois de salvar, para um segundo clique não criar outra reserva em outro quarto
  const formulario = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resultado?.ok) formulario.current?.reset();
  }, [resultado]);

  const noites = contarNoites(entrada, saida);
  // só oferece o que está livre no período; quem garante de verdade é o banco
  const livres = noites >= 1 ? quartos.filter((q) => !q.ocupado.some(([de, ate]) => entrada < ate && saida > de)) : [];
  const quarto = livres.find((q) => String(q.id) === escolhido) ?? livres[0];

  return (
    <form
      ref={formulario}
      // action: antes de a página carregar por completo, os dados vão por POST e nunca na URL
      action={enviar}
      // envio manual para os campos não serem apagados quando a reserva é recusada
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        startTransition(() => enviar(dados));
      }}
      className="flex max-w-2xl flex-col gap-5 rounded-2xl border border-[#e5ebea] bg-white p-7"
    >
      {edicao && <input type="hidden" name="id" value={edicao.id} />}
      <label className={rotulo}>
        Nome do cliente
        <input name="nome" defaultValue={edicao?.nome} required maxLength={100} className={campo} />
      </label>
      <label className={rotulo}>
        Telefone
        <input name="telefone" type="tel" defaultValue={edicao?.telefone} required maxLength={20} className={campo} />
      </label>
      <div className="flex flex-wrap gap-4">
        <label className={`${rotulo} flex-[1_1_200px]`}>
          Entrada
          <input name="entrada" type="date" required min={minimo} value={entrada} onChange={(e) => setEntrada(e.target.value)} className={campo} />
        </label>
        <label className={`${rotulo} flex-[1_1_200px]`}>
          Saída
          <input name="saida" type="date" required min={entrada || minimo} value={saida} onChange={(e) => setSaida(e.target.value)} className={campo} />
        </label>
      </div>
      <div className="flex flex-wrap gap-4">
        <label className={`${rotulo} flex-[1_1_200px]`}>
          Entra a partir de
          <input name="hora_entrada" type="time" required defaultValue={edicao?.horaEntrada ?? horarios.entrada} className={campo} />
        </label>
        <label className={`${rotulo} flex-[1_1_200px]`}>
          Sai até
          <input name="hora_saida" type="time" required defaultValue={edicao?.horaSaida ?? horarios.saida} className={campo} />
        </label>
      </div>
      <label className={rotulo}>
        Quarto (livres no período)
        <select name="quarto" required value={quarto?.id ?? ""} onChange={(e) => setEscolhido(e.target.value)} className={campo}>
          {!livres.length && <option value="">Nenhum quarto livre nessas datas</option>}
          {livres.map((q) => (
            <option key={q.id} value={q.id}>
              Quarto {q.numero} · R$ {paraReais(q.diaria_centavos)}
            </option>
          ))}
        </select>
      </label>
      {edicao?.pago && <input type="hidden" name="forma" value={edicao.forma} />}
      <fieldset className="flex flex-wrap gap-x-6">
        <legend className="pb-1 font-medium">Forma de pagamento</legend>
        {FORMAS.map(([valor, nome], i) => (
          <label key={valor} className="flex min-h-11 items-center gap-2">
            <input type="radio" name="forma" value={valor} defaultChecked={edicao ? valor === edicao.forma : i === 0} disabled={edicao?.pago} />
            {nome}
          </label>
        ))}
      </fieldset>
      {edicao ? (
        <p className="text-[#4c5a55]">{edicao.pago ? "Reserva já paga: o total não pode mudar." : "Pagamento pendente: registre na tela da reserva."}</p>
      ) : (
        <label className="flex min-h-11 items-center gap-2.5 font-medium">
          <input type="checkbox" name="pago" />
          Cliente já pagou o valor total
        </label>
      )}
      {quarto && (
        <p className="flex items-baseline justify-between border-t border-[#e5ebea] pt-4">
          <span>Total ({noites} {noites === 1 ? "diária" : "diárias"})</span>
          <strong className="text-3xl">R$ {paraReais(quarto.diaria_centavos * noites)}</strong>
        </p>
      )}
      <p className="rounded-xl bg-[#eef5f4] p-3 text-sm">
        Atendido por <strong>{atendente}</strong>.{!edicao && " A data e a hora são gravadas ao salvar."}
      </p>
      {resultado && (
        <p role="status" className={resultado.erro ? "text-[#a12622]" : "font-semibold text-[#14503c]"}>
          {resultado.erro ?? resultado.ok}{" "}
          {resultado.id && (
            <Link href={`/reservas/${resultado.id}`} className="underline">
              Abrir reserva
            </Link>
          )}
        </p>
      )}
      <button disabled={enviando || !quarto} className="min-h-[52px] cursor-pointer rounded-xl bg-[#0f766e] font-bold text-white disabled:opacity-60">
        {enviando ? "Salvando…" : edicao ? "Salvar alterações" : "Salvar reserva"}
      </button>
    </form>
  );
}
