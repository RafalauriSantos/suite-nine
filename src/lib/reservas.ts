import "server-only";
import { sql } from "./db";
import type { Andamento } from "./reserva";
import { exigirFuncionario } from "./sessao";

export type QuartoReservavel = { id: number; numero: number; diaria_centavos: number; ocupado: [string, string][] };

/** Quartos do hotel com os períodos já tomados. `ignorar` tira da conta a reserva que está sendo editada. */
export async function quartosReservaveis(hotelId: number, ignorar = 0) {
  return (await sql`
    select q.id, q.numero, q.diaria_centavos,
           coalesce(json_agg(json_build_array(r.entrada, r.saida)) filter (where r.id is not null), '[]') as ocupado
    from quartos q
    left join reservas r on r.quarto_id = q.id and r.id <> ${ignorar} and r.cancelada_em is null and r.checkout_em is null
    where q.hotel_id = ${hotelId}
    group by q.id
    order by q.numero`) as QuartoReservavel[];
}

export type Reserva = Andamento & {
  id: number;
  quarto_id: number;
  quarto: number;
  cliente: string;
  telefone: string;
  forma_pagamento: string | null;
  atendente: string;
  quando: string;
  hora_entrada: string;
  hora_saida: string;
};

/** Horário padrão do hotel, no formato HH:MM. */
export async function horariosDoHotel(hotelId: number) {
  const [h] = await sql`select to_char(hora_entrada, 'HH24:MI') as entrada, to_char(hora_saida, 'HH24:MI') as saida from hoteis where id = ${hotelId}`;
  return h as { entrada: string; saida: string };
}

/** Reservas do hotel de quem está logado: todas (mais recentes primeiro) ou uma só, pelo id. */
export async function buscarReservas(id: number | null = null) {
  const { hotel_id } = await exigirFuncionario();
  // shortcut: as 300 mais recentes; paginar e buscar no banco quando o histórico passar disso
  return (await sql`
    select r.id, r.quarto_id, q.numero as quarto, c.nome as cliente, c.telefone, f.nome as atendente,
           r.entrada::text, r.saida::text, r.diaria_centavos, r.forma_pagamento, r.valor_pago_centavos,
           r.checkin_em, r.checkout_em, r.cancelada_em,
           to_char(r.hora_entrada, 'HH24:MI') as hora_entrada, to_char(r.hora_saida, 'HH24:MI') as hora_saida,
           to_char(r.criado_em at time zone 'America/Sao_Paulo', 'DD/MM/YYYY às HH24:MI') as quando
    from reservas r
    join quartos q on q.id = r.quarto_id
    join clientes c on c.id = r.cliente_id
    join funcionarios f on f.id = r.atendido_por
    where r.hotel_id = ${hotel_id} and (${id}::int is null or r.id = ${id})
    order by r.id desc
    limit 300`) as Reserva[];
}
