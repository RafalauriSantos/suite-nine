import { Suspense } from "react";
import { sql } from "@/lib/db";
import { hoje } from "@/lib/hoje";
import { exigirFuncionario } from "@/lib/sessao";
import { Formulario, type QuartoReservavel } from "./formulario";

export default function NovaReserva({ searchParams }: PageProps<"/reservas/nova">) {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Nova reserva</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Conteudo({ searchParams }: Pick<PageProps<"/reservas/nova">, "searchParams">) {
  const { hotel_id, nome } = await exigirFuncionario();
  const quartos = (await sql`
    select q.id, q.numero, q.diaria_centavos,
           coalesce(json_agg(json_build_array(r.entrada, r.saida)) filter (where r.id is not null), '[]') as ocupado
    from quartos q
    left join reservas r on r.quarto_id = q.id and r.cancelada_em is null and r.checkout_em is null
    where q.hotel_id = ${hotel_id}
    group by q.id
    order by q.numero`) as QuartoReservavel[];
  const { quarto } = await searchParams;
  return <Formulario quartos={quartos} atendente={nome} hoje={hoje()} inicial={String(quarto ?? "")} />;
}
