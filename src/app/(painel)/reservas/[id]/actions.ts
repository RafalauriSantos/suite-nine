"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { hoje } from "@/lib/hoje";
import { FORMAS } from "@/lib/reserva";
import { exigirFuncionario } from "@/lib/sessao";

const RECUSAS: Record<string, string> = {
  // o banco é a última palavra: os códigos vêm das regras em db/schema.sql
  checkin: "Não dá para fazer o check-in: o quarto está em limpeza ou ocupado.",
  checkout: "Registre o pagamento para liberar o check-out.",
};

export async function operar(_anterior: string | undefined, dados: FormData): Promise<string | undefined> {
  const { hotel_id } = await exigirFuncionario();
  const id = Number(dados.get("id")) || 0;
  const acao = String(dados.get("acao"));
  let alteradas: unknown[];

  try {
    if (acao === "checkin") {
      const dia = hoje();
      alteradas = await sql`update reservas set checkin_em = now()
        where id = ${id} and hotel_id = ${hotel_id} and checkin_em is null and cancelada_em is null
          and entrada <= ${dia} and saida > ${dia} returning id`;
    } else if (acao === "checkout") {
      alteradas = await sql`update reservas set checkout_em = now()
        where id = ${id} and hotel_id = ${hotel_id} and checkin_em is not null and checkout_em is null returning id`;
    } else if (acao === "cancelar") {
      alteradas = await sql`update reservas set cancelada_em = now()
        where id = ${id} and hotel_id = ${hotel_id} and checkin_em is null and cancelada_em is null returning id`;
    } else if (FORMAS.some(([forma]) => forma === acao)) {
      alteradas = await sql`update reservas
        set forma_pagamento = ${acao}, pago_em = now(), valor_pago_centavos = diaria_centavos * (saida - entrada)
        where id = ${id} and hotel_id = ${hotel_id} and pago_em is null and cancelada_em is null returning id`;
    } else {
      return "Ação desconhecida.";
    }
  } catch (erro) {
    const { code } = erro as { code?: string };
    if ((code === "23514" || code === "23505") && RECUSAS[acao]) return RECUSAS[acao];
    throw erro;
  }

  revalidatePath("/", "layout");
  if (!alteradas.length) return "Essa ação não vale mais para esta reserva. Confira a situação.";
}
