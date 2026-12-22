import { headers } from "next/headers";
import { Suspense } from "react";
import { sql } from "@/lib/db";
import { exigirSuperAdmin } from "@/lib/sessao";
import { mudarAcesso } from "./actions";
import { NovoFuncionario } from "./formulario";
import { NovaSenha } from "./nova-senha";

export default function Funcionarios() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Funcionários</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <Equipe />
      </Suspense>
    </>
  );
}

async function origem() {
  const pedido = await headers();
  return `${pedido.get("x-forwarded-proto") ?? "http"}://${pedido.get("host")}`;
}

async function Equipe() {
  const { hotel_id, hotel, id: eu } = await exigirSuperAdmin();
  const link = `${await origem()}/login?hotel=${encodeURIComponent(hotel)}`;
  const equipe = (await sql`select id, nome, ativo, super_admin from funcionarios where hotel_id = ${hotel_id} order by nome`) as {
    id: number;
    nome: string;
    ativo: boolean;
    super_admin: boolean;
  }[];

  return (
    <>
      <div className="flex max-w-4xl flex-col items-start gap-3 rounded-2xl bg-[#eef5f4] p-4">
      <p>
        Link de acesso para os funcionários:{" "}
        <a href={link} className="break-all font-semibold text-[#0f766e] underline">
          {link}
        </a>
      </p>
        {/* sem número no endereço: o WhatsApp deixa escolher para quem enviar */}
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`Acesso ao sistema do ${hotel}: ${link}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center rounded-xl bg-[#0f766e] px-5 font-semibold text-white max-md:w-full"
        >
          Enviar pelo WhatsApp
        </a>
      </div>
      <NovoFuncionario />
      <ul className="max-w-4xl rounded-2xl border border-[#e5ebea] bg-white px-6">
      {equipe.map((f) => (
        <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef5f4] py-4 last:border-0">
          <span>
            <strong>{f.nome}</strong>
            {f.super_admin && " · super admin"}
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
          <NovaSenha id={f.id} nome={f.nome} />
        </li>
      ))}
    </ul>
    </>
  );
}
