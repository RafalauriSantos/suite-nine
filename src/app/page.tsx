import { Suspense } from "react";
import { exigirFuncionario } from "@/lib/sessao";
import { sair } from "./login/actions";

export default function Inicio() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-8">
      <Suspense fallback={<p>Carregando…</p>}>
        <Painel />
      </Suspense>
    </main>
  );
}

async function Painel() {
  const funcionario = await exigirFuncionario();
  return (
    <>
      <p className="text-[#4c5a55]">{funcionario.hotel}</p>
      <h1 className="text-3xl font-bold tracking-tight">Olá, {funcionario.nome}</h1>
      <p>A tela de quartos é o próximo passo.</p>
      <form action={sair}>
        <button className="min-h-11 cursor-pointer rounded-xl border border-[#0f766e] px-5 font-semibold text-[#0f766e]">
          Sair
        </button>
      </form>
    </>
  );
}
