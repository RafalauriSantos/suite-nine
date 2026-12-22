import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Voltar } from "../../../../voltar";
import { hoje } from "@/lib/hoje";
import { situacao } from "@/lib/reserva";
import { buscarReservas, horariosDoHotel, quartosReservaveis } from "@/lib/reservas";
import { exigirFuncionario } from "@/lib/sessao";
import { Formulario } from "../../nova/formulario";

export default function Editar({ params }: PageProps<"/reservas/[id]/editar">) {
  return (
    <>
      <div className="flex items-center gap-2">
        <Voltar para="/reservas" />
        <h1 className="text-xl font-bold tracking-tight md:text-3xl">Editar reserva</h1>
      </div>
      <Suspense fallback={<p>Carregando…</p>}>
        <Conteudo params={params} />
      </Suspense>
    </>
  );
}

async function Conteudo({ params }: Pick<PageProps<"/reservas/[id]/editar">, "params">) {
  const id = Number((await params).id);
  const { hotel_id } = await exigirFuncionario();
  const [r] = Number.isInteger(id) && id > 0 && id <= 2_147_483_647 ? await buscarReservas(id) : [];
  if (!r) notFound();
  if (situacao(r) !== "Aguardando check-in") redirect(`/reservas/${id}`);

  return (
    <Formulario
      quartos={await quartosReservaveis(hotel_id, id)}
      horarios={await horariosDoHotel(hotel_id)}
      atendente={r.atendente}
      hoje={hoje()}
      inicial=""
      edicao={{
        id,
        nome: r.cliente,
        telefone: r.telefone,
        quarto: String(r.quarto_id),
        entrada: r.entrada,
        saida: r.saida,
        forma: r.forma_pagamento ?? "pix",
        pago: Boolean(r.valor_pago_centavos),
        horaEntrada: r.hora_entrada,
        horaSaida: r.hora_saida,
      }}
    />
  );
}
