"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { paraReais } from "@/lib/dinheiro";
import type { QuartoReservavel } from "@/lib/reservas";
import { contarNoites, FORMAS } from "@/lib/reserva";
import { editar, reservar } from "./actions";

const campo = "min-h-12 w-full min-w-0 rounded-xl border border-[#76898a] bg-white px-3 font-normal";
const rotulo = "flex flex-col gap-1.5 font-medium";

const somarDias = (data: string, dias: number) => {
  const d = new Date(`${data}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return data;
  d.setUTCDate(d.getUTCDate() + dias);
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
  const [saida, setSaida] = useState(edicao?.saida ?? somarDias(hoje, 1));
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
      className="flex max-w-2xl flex-col gap-5 md:rounded-2xl md:border md:border-[#e5ebea] md:bg-white md:p-7"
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
        {/* no celular a saída é escolhida pelo número de noites */}
        <div className="flex w-full items-center justify-between rounded-2xl bg-white p-3 md:hidden">
          <button type="button" aria-label="Uma noite a menos" onClick={() => setSaida(somarDias(entrada, Math.max(1, (noites || 1) - 1)))} className="size-13 cursor-pointer rounded-2xl bg-[#eef3f2] text-2xl">
            −
          </button>
          <p className="text-center">
            <span className="block text-3xl font-extrabold leading-none">{noites >= 1 ? noites : "–"}</span>
            <span className="text-sm text-[#5b6b66]">{noites === 1 ? "noite" : "noites"} · sai {saida.split("-").reverse().slice(0, 2).join("/")}</span>
          </p>
          <button type="button" aria-label="Uma noite a mais" onClick={() => setSaida(somarDias(entrada, (noites >= 1 ? noites : 0) + 1))} className="size-13 cursor-pointer rounded-2xl bg-[#eef3f2] text-2xl">
            +
          </button>
        </div>
        <label className={`${rotulo} flex-[1_1_200px] max-md:hidden`}>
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
      <div className="md:hidden">
        <p className="mb-2 font-bold">Quarto livre</p>
        {!livres.length && <p>Nenhum quarto livre nessas datas</p>}
        <div className="flex flex-wrap gap-2">
          {livres.map((q) => (
            <button
              key={q.id}
              type="button"
              aria-pressed={quarto?.id === q.id}
              onClick={() => setEscolhido(String(q.id))}
              className="h-12 w-[4.5rem] cursor-pointer rounded-2xl bg-white font-bold aria-pressed:bg-[#0f766e] aria-pressed:text-white"
            >
              {q.numero}
            </button>
          ))}
        </div>
      </div>
      <label className={`${rotulo} max-md:hidden`}>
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
      <fieldset className="flex flex-wrap gap-x-6 max-md:gap-x-1.5">
        <legend className="pb-1 font-medium">Forma de pagamento</legend>
        {FORMAS.map(([valor, nome], i) => (
          <label key={valor} className="flex min-h-11 items-center gap-2 max-md:flex-1 max-md:justify-center max-md:rounded-xl max-md:bg-white max-md:font-bold max-md:has-checked:bg-[#0f766e] max-md:has-checked:text-white max-md:has-focus-visible:outline-2">
            <input type="radio" name="forma" value={valor} defaultChecked={edicao ? valor === edicao.forma : i === 0} disabled={edicao?.pago} className="max-md:sr-only" />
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
      <p className="rounded-xl bg-[#eef5f4] p-3 text-sm">
        Atendido por <strong>{atendente}</strong>.{!edicao && " A data e a hora são gravadas ao salvar."}
      </p>
      <div className="flex flex-col gap-4 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-10 max-md:flex-row max-md:flex-wrap max-md:items-center max-md:border-t max-md:border-[#e5ebea] max-md:bg-white max-md:px-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:pt-3">
        {resultado && (
          <p role="status" className={`max-md:w-full max-md:text-sm ${resultado.erro ? "text-[#a12622]" : "font-semibold text-[#14503c]"}`}>
            {resultado.erro ?? resultado.ok}{" "}
            {resultado.id && (
              <Link href={`/reservas/${resultado.id}`} className="underline">
                Abrir reserva
              </Link>
            )}
          </p>
        )}
        {quarto && (
          <p className="flex items-baseline justify-between border-[#e5ebea] max-md:flex-col md:border-t md:pt-4">
            <span className="max-md:text-xs max-md:text-[#5b6b66]">Total ({noites} {noites === 1 ? "diária" : "diárias"})</span>
            <strong className="text-3xl max-md:text-2xl">R$ {paraReais(quarto.diaria_centavos * noites)}</strong>
          </p>
        )}
        <button disabled={enviando || !quarto} className="min-h-[52px] cursor-pointer rounded-xl bg-[#0f766e] font-bold text-white disabled:opacity-60 max-md:flex-1 max-md:rounded-2xl">
          {enviando ? "Salvando…" : edicao ? "Salvar alterações" : "Salvar reserva"}
        </button>
      </div>
    </form>
  );
}
