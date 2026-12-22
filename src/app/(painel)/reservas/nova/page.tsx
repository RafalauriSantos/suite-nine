import { Suspense } from "react";
import { Voltar } from "../../../voltar";
import { hoje } from "@/lib/hoje";
import { horariosDoHotel, quartosReservaveis } from "@/lib/reservas";
import { exigirFuncionario } from "@/lib/sessao";
import { Formulario } from "./formulario";

export default function NovaReserva({ searchParams }: PageProps<"/reservas/nova">) {
  return (
    <>
      <div className="flex items-center gap-2">
        <Voltar para="/quartos" />
        <h1 className="text-xl font-bold tracking-tight md:text-3xl">Nova reserva</h1>
      </div>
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
