"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { paraCentavos } from "@/lib/dinheiro";
import { horaValida } from "@/lib/reserva";
import { exigirFuncionario } from "@/lib/sessao";

export type Resultado = { erro?: string; ok?: string } | undefined;

const VALOR_INVALIDO = "Informe um valor como 120 ou 120,00.";

export async function adicionarQuarto(_anterior: Resultado, dados: FormData): Promise<Resultado> {
  const { hotel_id } = await exigirFuncionario();
  const numero = Number(dados.get("numero"));
  const diaria = paraCentavos(String(dados.get("diaria") ?? ""));
  if (!Number.isInteger(numero) || numero < 1 || numero > 99999) return { erro: "Informe o número do quarto." };
  if (!diaria) return { erro: VALOR_INVALIDO };

  const criados = await sql`
    insert into quartos (hotel_id, numero, diaria_centavos) values (${hotel_id}, ${numero}, ${diaria})
    on conflict (hotel_id, numero) do nothing returning id`;
  if (!criados.length) return { erro: `O quarto ${numero} já existe.` };
  revalidatePath("/", "layout");
  return { ok: `Quarto ${numero} adicionado.` };
}

export async function mudarDiaria(_anterior: Resultado, dados: FormData): Promise<Resultado> {
  const { hotel_id } = await exigirFuncionario();
  const diaria = paraCentavos(String(dados.get("diaria") ?? ""));
  if (!diaria) return { erro: VALOR_INVALIDO };

  // o filtro por hotel impede mexer no quarto de outro hotel trocando o id
  const salvos = await sql`update quartos set diaria_centavos = ${diaria}
            where id = ${Number(dados.get("id")) || 0} and hotel_id = ${hotel_id} returning id`;
  if (!salvos.length) return { erro: "Quarto não encontrado." };
  revalidatePath("/", "layout");
  return { ok: "Valor salvo." };
}

export async function mudarHorarios(_anterior: Resultado, dados: FormData): Promise<Resultado> {
  const { hotel_id } = await exigirFuncionario();
  const entrada = String(dados.get("hora_entrada") ?? "");
  const saida = String(dados.get("hora_saida") ?? "");
  if (!horaValida(entrada) || !horaValida(saida)) return { erro: "Informe os dois horários." };
  await sql`update hoteis set hora_entrada = ${entrada}, hora_saida = ${saida} where id = ${hotel_id}`;
  revalidatePath("/", "layout");
  return { ok: "Horários salvos. Valem para as próximas reservas." };
}

export async function marcarLivre(dados: FormData) {
  const { hotel_id } = await exigirFuncionario();
  await sql`update quartos set em_limpeza = false
            where id = ${Number(dados.get("id")) || 0} and hotel_id = ${hotel_id}`;
  revalidatePath("/", "layout");
}
