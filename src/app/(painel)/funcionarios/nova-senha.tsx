"use client";

import { useActionState } from "react";
import { CampoSenha } from "../../campo-senha";
import { redefinirSenha } from "./actions";

export function NovaSenha({ id, nome }: { id: number; nome: string }) {
  const [resultado, enviar, enviando] = useActionState(redefinirSenha, undefined);
  return (
    <details className="w-full">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-[#0f766e]">Nova senha</summary>
      <form action={enviar} className="flex flex-wrap items-center gap-2 pt-2">
        <input type="hidden" name="id" value={id} />
        <span className="min-w-0 flex-[1_1_220px]">
          <CampoSenha
            name="senha"
            required
            minLength={8}
            maxLength={200}
            autoComplete="new-password"
            aria-label={`Nova senha de ${nome} (mínimo 8)`}
            placeholder="Mínimo 8 caracteres"
            className="min-h-12 rounded-xl border border-[#76898a] bg-white px-3"
          />
        </span>
        <button disabled={enviando} className="min-h-12 cursor-pointer rounded-xl bg-[#0f766e] px-5 font-semibold text-white disabled:opacity-60">
          Salvar senha
        </button>
        {resultado && (
          <p role="status" className={`w-full text-sm ${resultado.erro ? "text-[#a12622]" : "text-[#14503c]"}`}>
            {resultado.erro ?? resultado.ok}
          </p>
        )}
      </form>
    </details>
  );
}
