"use client";

import { CampoSenha } from "../campo-senha";
import { useState, startTransition, useActionState } from "react";
import { cadastrarHotel } from "./actions";

const campo = "min-h-[52px] rounded-xl border border-[#76898a] bg-white px-3.5 font-normal";
const rotulo = "flex flex-col gap-2 font-semibold";

export function Formulario() {
  const [erro, enviar, enviando] = useActionState(cadastrarHotel, undefined);
  const [hotel, setHotel] = useState("");
  const [nome, setNome] = useState("");
  return (
    <form
      action={enviar}
      // envio manual para os campos não serem apagados quando o cadastro é recusado
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        startTransition(() => enviar(dados));
      }}
      className="flex flex-col gap-5"
    >
      <label className={rotulo}>
        Nome do hotel
        <input name="hotel" required minLength={3} maxLength={100} value={hotel} onChange={(e) => setHotel(e.target.value)} className={campo} />
      </label>
      <label className={rotulo}>
        Seu nome
        <input name="nome" autoComplete="name" required minLength={3} maxLength={60} value={nome} onChange={(e) => setNome(e.target.value)} className={campo} />
      </label>
      <label className={rotulo}>
        Senha (mínimo 8)
        <CampoSenha name="senha" autoComplete="new-password" required minLength={8} maxLength={200} className={campo} />
      </label>
      {erro && (
        <p role="alert" className="text-[#a12622]">
          {erro}
        </p>
      )}
      <button disabled={enviando} className="min-h-[52px] cursor-pointer rounded-xl bg-[#0f766e] font-bold text-white disabled:opacity-60">
        {enviando ? "Criando…" : "Criar cadastro"}
      </button>
    </form>
  );
}
