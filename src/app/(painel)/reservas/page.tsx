import { Suspense } from "react";
import { situacao } from "@/lib/reserva";
import { buscarReservas } from "@/lib/reservas";
import { Tabela } from "./tabela";

export default function Historico() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Histórico de reservas</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <Conteudo />
      </Suspense>
    </>
  );
}

async function Conteudo() {
  const reservas = await buscarReservas();
  return (
    <Tabela
      linhas={reservas.map((r) => ({
        id: r.id,
        cliente: r.cliente,
        quarto: r.quarto,
        entrada: r.entrada,
        pago: Boolean(r.valor_pago_centavos),
        situacao: situacao(r),
        atendente: `${r.atendente} · ${r.quando}`,
      }))}
    />
  );
}
