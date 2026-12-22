"use server";

import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { chaveDoNome } from "@/lib/nome";
import { conferirSenha, gerarHash } from "@/lib/senha";
import { criarSessao, encerrarSessao } from "@/lib/sessao";

const ERRO = "Hotel, nome ou senha incorretos. Após 5 tentativas, aguarde 15 minutos.";
// conferido quando o usuário não existe, para o tempo de resposta não revelar isso
const hashFalso = gerarHash("usuario-inexistente");

export async function entrar(_anterior: string | undefined, dados: FormData) {
  const hotel = chaveDoNome(String(dados.get("hotel") ?? ""));
  const usuario = chaveDoNome(String(dados.get("usuario") ?? ""));
  const senha = String(dados.get("senha") ?? "");
  if (!hotel || !usuario || !senha || hotel.length > 100 || usuario.length > 60 || senha.length > 200) return ERRO;

  // a tentativa é contada antes de conferir a senha, para pedidos simultâneos não furarem o limite
  const [conta] = await sql`
    update funcionarios f set
      tentativas = case when tentativas >= 4 then 0 else tentativas + 1 end,
      bloqueado_ate = case when tentativas >= 4 then now() + interval '15 minutes' end
    from hoteis h
    where h.id = f.hotel_id and h.chave = ${hotel} and f.usuario = ${usuario} and f.ativo
      and (f.bloqueado_ate is null or f.bloqueado_ate < now())
    returning f.id, f.senha_hash`;

  const confere = await conferirSenha(senha, conta?.senha_hash ?? (await hashFalso));
  if (!conta || !confere) return ERRO;

  await sql`update funcionarios set tentativas = 0, bloqueado_ate = null where id = ${conta.id}`;
  await criarSessao(conta.id);
  redirect("/quartos");
}

export async function sair() {
  await encerrarSessao();
  redirect("/login");
}
