"use server";

import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { chaveDoNome } from "@/lib/nome";
import { gerarHash } from "@/lib/senha";
import { criarSessao } from "@/lib/sessao";

export async function cadastrarHotel(_anterior: string | undefined, dados: FormData) {
  const limpo = (campo: string) => String(dados.get(campo) ?? "").trim().replace(/\s+/g, " ");
  const hotel = limpo("hotel");
  const nome = limpo("nome");
  const senha = String(dados.get("senha") ?? "");
  const chave = chaveDoNome(hotel);
  const usuario = chaveDoNome(nome);
  if (chave.length < 3 || chave.length > 100) return "O nome do hotel precisa ter de 3 a 100 letras.";
  if (usuario.length < 3 || usuario.length > 60) return "O seu nome precisa ter de 3 a 60 letras.";
  if (senha.length < 8 || senha.length > 200) return "A senha precisa ter pelo menos 8 caracteres.";

  let id: number;
  try {
    const [criado] = await sql`select criar_hotel(${hotel}, ${chave}, ${nome}, ${usuario}, ${await gerarHash(senha)}) as id`;
    id = criado.id;
  } catch (erro) {
    if ((erro as { code?: string }).code === "23505") return `Já existe um hotel chamado "${hotel}". Acrescente a cidade, por exemplo.`;
    throw erro;
  }
  await criarSessao(id);
  redirect("/quartos");
}
