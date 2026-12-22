"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { paraReais } from "@/lib/dinheiro";
import { hoje } from "@/lib/hoje";
import { validarReserva } from "@/lib/reserva";
import { exigirFuncionario } from "@/lib/sessao";

export type Resultado = { erro?: string; ok?: string; id?: number } | undefined;

const lerCampos = (dados: FormData) => {
  const texto = (campo: string) => String(dados.get(campo) ?? "");
  return {
    nome: texto("nome"),
    telefone: texto("telefone"),
    quarto: texto("quarto"),
    entrada: texto("entrada"),
    saida: texto("saida"),
    forma: texto("forma"),
    pago: dados.has("pago"),
    horaEntrada: texto("hora_entrada"),
    horaSaida: texto("hora_saida"),
  };
};

export async function reservar(_anterior: Resultado, dados: FormData): Promise<Resultado> {
  const funcionario = await exigirFuncionario();
  const reserva = validarReserva(lerCampos(dados), hoje());
  if ("erro" in reserva) return reserva;
  const { nome, telefone, quartoId, entrada, saida, noites, forma, pago, horaEntrada, horaSaida } = reserva;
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
                            forma_pagamento, pago_em, valor_pago_centavos, hora_entrada, hora_saida)
      select ${hotel_id}, q.id, cliente.id, ${atendente}, ${entrada}, ${saida}, q.diaria_centavos,
             ${forma}, case when ${pago}::boolean then now() end,
             case when ${pago}::boolean then q.diaria_centavos * ${noites}::int end, ${horaEntrada}, ${horaSaida}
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

export async function editar(_anterior: Resultado, dados: FormData): Promise<Resultado> {
  const { hotel_id } = await exigirFuncionario();
  const id = Number(dados.get("id")) || 0;
  const [atual] = await sql`
    select entrada::text, valor_pago_centavos from reservas
    where id = ${id} and hotel_id = ${hotel_id} and checkin_em is null and cancelada_em is null`;
  if (!atual) return { erro: "Só dá para editar uma reserva que ainda aguarda o check-in." };

  // cliente que se atrasou mantém a data de entrada original, mesmo que já tenha passado
  const minimo = atual.entrada < hoje() ? atual.entrada : hoje();
  const reserva = validarReserva(lerCampos(dados), minimo);
  if ("erro" in reserva) return reserva;
  const { nome, telefone, quartoId, entrada, saida, noites, forma, horaEntrada, horaSaida } = reserva;

  // reserva paga não muda de valor: não há cobrança de diferença nem devolução parcial aqui
  const [quarto] = await sql`
    select case when r.quarto_id = q.id then r.diaria_centavos else q.diaria_centavos end as diaria
    from quartos q join reservas r on r.id = ${id} and r.hotel_id = q.hotel_id
    where q.id = ${quartoId} and q.hotel_id = ${hotel_id}`;
  if (!quarto) return { erro: "Quarto não encontrado." };
  if (atual.valor_pago_centavos && atual.valor_pago_centavos !== quarto.diaria * noites)
    return { erro: `Esta reserva já foi paga (R$ ${paraReais(atual.valor_pago_centavos)}) e o novo total seria R$ ${paraReais(quarto.diaria * noites)}. Para mudar o valor, cancele e faça outra.` };

  try {
    const salvas = await sql`
      with cliente as (
        insert into clientes (hotel_id, nome, telefone) values (${hotel_id}, ${nome}, ${telefone})
        on conflict (hotel_id, nome, telefone) do update set nome = excluded.nome
        returning id
      )
      update reservas set cliente_id = cliente.id, quarto_id = ${quartoId}, entrada = ${entrada}, saida = ${saida},
             hora_entrada = ${horaEntrada}, hora_saida = ${horaSaida},
             diaria_centavos = ${quarto.diaria}, forma_pagamento = case when pago_em is null then ${forma} else forma_pagamento end
      from cliente
      where reservas.id = ${id} and reservas.hotel_id = ${hotel_id} and checkin_em is null and cancelada_em is null
      returning reservas.id`;
    if (!salvas.length) return { erro: "A reserva mudou enquanto você editava. Abra de novo." };
  } catch (erro) {
    if ((erro as { code?: string }).code === "23P01") return { erro: "Esse quarto já está reservado nesse período." };
    throw erro;
  }
  revalidatePath("/", "layout");
  redirect(`/reservas/${id}`);
}
