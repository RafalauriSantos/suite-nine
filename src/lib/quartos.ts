import "server-only";
import { sql } from "./db";
import { exigirFuncionario } from "./sessao";

export type Quarto = {
  id: number;
  numero: number;
  diaria_centavos: number;
  situacao: "Livre" | "Ocupado" | "Limpeza";
  hospede: string | null;
  saida: string | null;
  hora_saida: string | null;
  pago: boolean;
  reserva_id: number | null;
};

/** Quartos do hotel de quem está logado. "Ocupado" vem da reserva com check-in e sem check-out. */
export async function listarQuartos() {
  const { hotel_id, hotel, nome } = await exigirFuncionario();
  const quartos = (await sql`
    select q.id, q.numero, q.diaria_centavos,
           case when r.id is not null then 'Ocupado' when q.em_limpeza then 'Limpeza' else 'Livre' end as situacao,
           c.nome as hospede, to_char(r.saida, 'DD/MM') as saida, to_char(r.hora_saida, 'HH24:MI') as hora_saida, r.pago_em is not null as pago, r.id as reserva_id
    from quartos q
    left join reservas r on r.quarto_id = q.id and r.checkin_em is not null and r.checkout_em is null
    left join clientes c on c.id = r.cliente_id
    where q.hotel_id = ${hotel_id}
    order by q.numero`) as Quarto[];
  return { hotel, nome, quartos };
}
