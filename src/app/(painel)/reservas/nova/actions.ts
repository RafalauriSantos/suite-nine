"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { paraReais } from "@/lib/dinheiro";
import { hoje } from "@/lib/hoje";
import { validarReserva } from "@/lib/reserva";
import { exigirFuncionario } from "@/lib/sessao";

export type Resultado = { erro?: string; ok?: string; id?: number } | undefined;

export async function reservar(_anterior: Resultado, dados: FormData): Promise<Resultado> {
  const funcionario = await exigirFuncionario();
  const texto = (campo: string) => String(dados.get(campo) ?? "");
  const reserva = validarReserva(
    {
      nome: texto("nome"),
      telefone: texto("telefone"),
      quarto: texto("quarto"),
      entrada: texto("entrada"),
      saida: texto("saida"),
      forma: texto("forma"),
      pago: dados.has("pago"),
    },
    hoje(),
  );
  if ("erro" in reserva) return reserva;
  const { nome, telefone, quartoId, entrada, saida, noites, forma, pago } = reserva;
  const { hotel_id, id: atendente } = funcionario;

  try {
    // um comando só: cliente e reserva são gravados juntos ou nenhum dos dois
    const [criada] = await sql`
      with cliente as (
        insert into clientes (hotel_id, nome, telefone) values (${hotel_id}, ${nome}, ${telefone})
        on conflict (hotel_id, nome, telefone) do update set nome = excluded.nome
        returning id
      )
      insert into reservas (hotel_id, quarto_id, cliente_id, atendido_por, entrada, saida, diaria_centavos,
                            forma_pagamento, pago_em, valor_pago_centavos)
      select ${hotel_id}, q.id, cliente.id, ${atendente}, ${entrada}, ${saida}, q.diaria_centavos,
             ${forma}, case when ${pago}::boolean then now() end,
             case when ${pago}::boolean then q.diaria_centavos * ${noites}::int end
      from quartos q, cliente
      where q.id = ${quartoId} and q.hotel_id = ${hotel_id}
      returning id, diaria_centavos,
                (select numero from quartos where id = quarto_id) as numero,
                to_char(criado_em at time zone 'America/Sao_Paulo', 'DD/MM às HH24:MI') as quando`;
    if (!criada) return { erro: "Quarto não encontrado." };
    revalidatePath("/", "layout");
    return {
      id: criada.id,
      ok: `Reserva do quarto ${criada.numero} salva para ${nome}: R$ ${paraReais(criada.diaria_centavos * noites)}, ${pago ? "pago" : "pagamento pendente"}. Atendido por ${funcionario.nome} em ${criada.quando}.`,
    };
  } catch (erro) {
    // 23P01: a restrição do banco que impede datas cruzadas no mesmo quarto
    if ((erro as { code?: string }).code === "23P01") return { erro: "Esse quarto já está reservado nesse período." };
    throw erro;
  }
}
