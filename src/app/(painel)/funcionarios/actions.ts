"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { chaveDoNome } from "@/lib/nome";
import { gerarHash } from "@/lib/senha";
import { exigirSuperAdmin } from "@/lib/sessao";

export type Resultado = { erro?: string; ok?: string } | undefined;

export async function adicionarFuncionario(_anterior: Resultado, dados: FormData): Promise<Resultado> {
  const { hotel_id } = await exigirSuperAdmin();
  const nome = String(dados.get("nome") ?? "").trim().replace(/\s+/g, " ");
  const chave = chaveDoNome(nome);
  const senha = String(dados.get("senha") ?? "");
  if (chave.length < 3 || chave.length > 60) return { erro: "O nome precisa ter de 3 a 60 letras." };
  if (senha.length < 8 || senha.length > 200) return { erro: "A senha precisa ter pelo menos 8 caracteres." };

  // o hotel vem da sessão, nunca do formulário
  const criados = await sql`
    insert into funcionarios (nome, usuario, senha_hash, hotel_id)
    values (${nome}, ${chave}, ${await gerarHash(senha)}, ${hotel_id})
    on conflict (hotel_id, usuario) do nothing returning id`;
  if (!criados.length) return { erro: `Já existe alguém com o nome "${nome}". Acrescente um sobrenome.` };
  revalidatePath("/funcionarios");
  return { ok: `${nome} já pode entrar com esse nome e a senha.` };
}

export async function mudarAcesso(dados: FormData) {
  const { hotel_id, id: eu } = await exigirSuperAdmin();
  const id = Number(dados.get("id")) || 0;
  const ativo = dados.get("ativo") === "true";
  // ninguém desliga a si mesmo, para o hotel não ficar sem acesso
  if (id === eu) return;
  await sql`update funcionarios set ativo = ${ativo} where id = ${id} and hotel_id = ${hotel_id}`;
  if (!ativo) await sql`delete from sessoes where funcionario_id in (select id from funcionarios where id = ${id} and hotel_id = ${hotel_id})`;
  revalidatePath("/funcionarios");
}

export async function redefinirSenha(_anterior: Resultado, dados: FormData): Promise<Resultado> {
  const { hotel_id, id: eu } = await exigirSuperAdmin();
  const id = Number(dados.get("id")) || 0;
  const senha = String(dados.get("senha") ?? "");
  if (senha.length < 8 || senha.length > 200) return { erro: "A senha precisa ter pelo menos 8 caracteres." };

  // também destrava quem errou a senha muitas vezes
  const [alterado] = await sql`
    update funcionarios set senha_hash = ${await gerarHash(senha)}, tentativas = 0, bloqueado_ate = null
    where id = ${id} and hotel_id = ${hotel_id} returning nome`;
  if (!alterado) return { erro: "Funcionário não encontrado." };
  // quem estava conectado com a senha antiga sai; a própria sessão continua
  if (id !== eu) await sql`delete from sessoes where funcionario_id = ${id}`;
  return { ok: `Senha de ${alterado.nome} atualizada.` };
}
