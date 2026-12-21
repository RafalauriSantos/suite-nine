"use client";

import { useActionState } from "react";
import { adicionarFuncionario } from "./actions";

const campo = "min-h-12 w-full min-w-0 rounded-xl border border-[#76898a] bg-white px-3 font-normal";
const rotulo = "flex flex-[1_1_180px] flex-col gap-1.5 font-medium";

export function NovoFuncionario() {
  const [resultado, enviar, enviando] = useActionState(adicionarFuncionario, undefined);
  return (
    <form action={enviar} className="flex max-w-4xl flex-wrap items-end gap-4 rounded-2xl border border-[#e5ebea] bg-white p-6">
      <label className={rotulo}>
        Nome
        <input name="nome" required maxLength={100} className={campo} />
      </label>
      <label className={rotulo}>
        Usuário
        <input name="usuario" required minLength={3} maxLength={60} autoCapitalize="none" autoComplete="off" className={campo} />
      </label>
      <label className={rotulo}>
        Senha (mínimo 8)
        <input name="senha" type="password" required minLength={8} maxLength={200} autoComplete="new-password" className={campo} />
      </label>
      <button disabled={enviando} className="min-h-12 cursor-pointer rounded-xl bg-[#0f766e] px-6 font-semibold text-white disabled:opacity-60">
        Adicionar funcionário
      </button>
      {resultado && (
        <p role="status" className={`w-full text-sm ${resultado.erro ? "text-[#a12622]" : "text-[#14503c]"}`}>
          {resultado.erro ?? resultado.ok}
        </p>
      )}
    </form>
  );
}
