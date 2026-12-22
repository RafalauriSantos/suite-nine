import { Suspense } from "react";
import { hoje } from "@/lib/hoje";
import { situacao } from "@/lib/reserva";
import { buscarReservas } from "@/lib/reservas";
import { Tabela } from "./tabela";

export default function Historico() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
        <span className="md:hidden">Reservas</span>
        <span className="max-md:hidden">Histórico de reservas</span>
      </h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <Conteudo />
      </Suspense>
    </>
  );
}

async function Conteudo() {
  const reservas = await buscarReservas();
  const dia = hoje();
  return (
    <Tabela
      linhas={reservas.map((r) => ({
        id: r.id,
        cliente: r.cliente,
        quarto: r.quarto,
        entrada: r.entrada,
        saida: r.saida,
        hoje: r.entrada <= dia && dia <= r.saida,
        proxima: r.entrada > dia,
        pago: Boolean(r.valor_pago_centavos),
        situacao: situacao(r),
        atendente: `${r.atendente} · ${r.quando}`,
      }))}
    />
  );
}
