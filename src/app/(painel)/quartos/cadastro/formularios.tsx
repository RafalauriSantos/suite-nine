"use client";

import { useActionState } from "react";
import { adicionarQuarto, mudarDiaria, mudarHorarios, type Resultado } from "../../actions";

const campo = "min-h-12 w-full min-w-0 rounded-xl border border-[#76898a] bg-white px-3 font-normal";

function Aviso({ resultado }: { resultado: Resultado }) {
  if (!resultado) return null;
  return (
    <p role="status" className={`w-full text-sm ${resultado.erro ? "text-[#a12622]" : "text-[#14503c]"}`}>
      {resultado.erro ?? resultado.ok}
    </p>
  );
}

export function NovoQuarto() {
  const [resultado, enviar, enviando] = useActionState(adicionarQuarto, undefined);
  return (
    <form action={enviar} className="flex max-w-4xl flex-wrap items-end gap-4 rounded-2xl border border-[#e5ebea] bg-white p-6">
      <label className="flex flex-[1_1_140px] flex-col gap-1.5 font-medium">
        Número
        <input name="numero" type="number" min={1} max={99999} required className={campo} />
      </label>
      <label className="flex flex-[1_1_140px] flex-col gap-1.5 font-medium">
        Valor da diária (R$)
        <input name="diaria" inputMode="decimal" required className={campo} />
      </label>
      <button disabled={enviando} className="min-h-12 cursor-pointer rounded-xl bg-[#0f766e] px-6 font-semibold text-white disabled:opacity-60">
        Adicionar quarto
      </button>
      <Aviso resultado={resultado} />
    </form>
  );
}

export function Diaria({ id, numero, valor }: { id: number; numero: number; valor: string }) {
  const [resultado, enviar, enviando] = useActionState(mudarDiaria, undefined);
  return (
    <li className="border-b border-[#eef5f4] py-3">
      <form action={enviar} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={id} />
        <strong className="w-10 text-xl">{numero}</strong>
        <input key={valor} name="diaria" inputMode="decimal" defaultValue={valor} required aria-label={`Diária do quarto ${numero} em reais`} className={`${campo} flex-1`} />
        <button disabled={enviando} className="min-h-12 cursor-pointer rounded-xl border border-[#0f766e] px-4 font-semibold text-[#0f766e] disabled:opacity-60">
          Salvar
        </button>
        <Aviso resultado={resultado} />
      </form>
    </li>
  );
}

export function Horarios({ entrada, saida }: { entrada: string; saida: string }) {
  const [resultado, enviar, enviando] = useActionState(mudarHorarios, undefined);
  return (
    <form action={enviar} className="flex max-w-4xl flex-wrap items-end gap-4 rounded-2xl border border-[#e5ebea] bg-white p-6">
      <label className="flex flex-[1_1_140px] flex-col gap-1.5 font-medium">
        Check-in a partir de
        <input key={entrada} name="hora_entrada" type="time" defaultValue={entrada} required className={campo} />
      </label>
      <label className="flex flex-[1_1_140px] flex-col gap-1.5 font-medium">
        Check-out até
        <input key={saida} name="hora_saida" type="time" defaultValue={saida} required className={campo} />
      </label>
      <button disabled={enviando} className="min-h-12 cursor-pointer rounded-xl border border-[#0f766e] px-6 font-semibold text-[#0f766e] disabled:opacity-60">
        Salvar horários
      </button>
      <Aviso resultado={resultado} />
    </form>
  );
}
