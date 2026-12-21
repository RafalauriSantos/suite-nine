import { Suspense } from "react";
import { sql } from "@/lib/db";
import { exigirFuncionario } from "@/lib/sessao";
import { mudarAcesso } from "./actions";
import { NovoFuncionario } from "./formulario";

export default function Funcionarios() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Funcionários</h1>
      <NovoFuncionario />
      <Suspense fallback={<p>Carregando…</p>}>
        <Lista />
      </Suspense>
    </>
  );
}

async function Lista() {
  const { hotel_id, id: eu } = await exigirFuncionario();
  const equipe = (await sql`select id, nome, usuario, ativo from funcionarios where hotel_id = ${hotel_id} order by nome`) as {
    id: number;
    nome: string;
    usuario: string;
    ativo: boolean;
  }[];

  return (
    <ul className="max-w-4xl rounded-2xl border border-[#e5ebea] bg-white px-6">
      {equipe.map((f) => (
        <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef5f4] py-4 last:border-0">
          <span>
            <strong>{f.nome}</strong> · {f.usuario}
            {!f.ativo && " · sem acesso"}
          </span>
          {f.id === eu ? (
            <span className="text-sm text-[#4c5a55]">é você</span>
          ) : (
            <form action={mudarAcesso}>
              <input type="hidden" name="id" value={f.id} />
              <input type="hidden" name="ativo" value={String(!f.ativo)} />
              <button className="min-h-11 cursor-pointer rounded-xl border border-[#0f766e] px-4 font-semibold text-[#0f766e]">
                {f.ativo ? "Retirar acesso" : "Devolver acesso"}
              </button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
