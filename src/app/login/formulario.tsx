"use client";

import { CampoSenha } from "../campo-senha";
import { useActionState } from "react";
import { entrar } from "./actions";

const campo = "min-h-[52px] rounded-xl border border-[#76898a] px-3.5 font-normal";

export function Formulario({ hotel = "" }: { hotel?: string }) {
  const [erro, enviar, enviando] = useActionState(entrar, undefined);
  return (
    <form action={enviar} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2 font-semibold">
        Hotel
        <input name="hotel" autoComplete="organization" required maxLength={100} defaultValue={hotel} className={campo} />
      </label>
      <label className="flex flex-col gap-2 font-semibold">
        Nome
        <input name="usuario" autoComplete="username" required maxLength={60} autoCapitalize="none" className={campo} />
      </label>
      <label className="flex flex-col gap-2 font-semibold">
        Senha
        <CampoSenha name="senha" autoComplete="current-password" required maxLength={200} className={campo} />
      </label>
      {erro && (
        <p role="alert" className="text-[#a12622]">
          {erro}
        </p>
      )}
      <button disabled={enviando} className="min-h-[52px] cursor-pointer rounded-xl bg-[#0f766e] font-bold text-white disabled:opacity-60">
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
