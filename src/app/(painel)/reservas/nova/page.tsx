import { Suspense } from "react";
import { hoje } from "@/lib/hoje";
import { horariosDoHotel, quartosReservaveis } from "@/lib/reservas";
import { exigirFuncionario } from "@/lib/sessao";
import { Formulario } from "./formulario";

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
  const [quartos, horarios] = await Promise.all([quartosReservaveis(hotel_id), horariosDoHotel(hotel_id)]);
  const { quarto } = await searchParams;
  return <Formulario quartos={quartos} horarios={horarios} atendente={nome} hoje={hoje()} inicial={String(quarto ?? "")} />;
}
