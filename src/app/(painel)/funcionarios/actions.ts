"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { gerarHash } from "@/lib/senha";
import { exigirFuncionario } from "@/lib/sessao";

export type Resultado = { erro?: string; ok?: string } | undefined;

export async function adicionarFuncionario(_anterior: Resultado, dados: FormData): Promise<Resultado> {
  const { hotel_id } = await exigirFuncionario();
  const nome = String(dados.get("nome") ?? "").trim();
  const usuario = String(dados.get("usuario") ?? "").trim().toLowerCase();
  const senha = String(dados.get("senha") ?? "");
  if (!nome || nome.length > 100) return { erro: "Informe o nome do funcionário." };
  if (!/^[a-z0-9._-]{3,60}$/.test(usuario)) return { erro: "O usuário precisa de 3 letras ou números, sem espaço nem acento." };
  if (senha.length < 8 || senha.length > 200) return { erro: "A senha precisa ter pelo menos 8 caracteres." };

  // o hotel vem da sessão, nunca do formulário
  const criados = await sql`
    insert into funcionarios (nome, usuario, senha_hash, hotel_id)
    values (${nome}, ${usuario}, ${await gerarHash(senha)}, ${hotel_id})
    on conflict (usuario) do nothing returning id`;
  if (!criados.length) return { erro: `O usuário "${usuario}" já está em uso. Escolha outro.` };
  revalidatePath("/funcionarios");
  return { ok: `${nome} já pode entrar com o usuário "${usuario}".` };
}

export async function mudarAcesso(dados: FormData) {
  const { hotel_id, id: eu } = await exigirFuncionario();
  const id = Number(dados.get("id")) || 0;
  const ativo = dados.get("ativo") === "true";
  // ninguém desliga a si mesmo, para o hotel não ficar sem acesso
  if (id === eu) return;
  await sql`update funcionarios set ativo = ${ativo} where id = ${id} and hotel_id = ${hotel_id}`;
  if (!ativo) await sql`delete from sessoes where funcionario_id in (select id from funcionarios where id = ${id} and hotel_id = ${hotel_id})`;
  revalidatePath("/funcionarios");
}
