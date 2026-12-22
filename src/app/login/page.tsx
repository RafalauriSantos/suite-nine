import Link from "next/link";
import { Suspense } from "react";
import { Marca } from "../marca";
import { Formulario } from "./formulario";
import { Ilustracao } from "./ilustracao";

export default function Login({ searchParams }: PageProps<"/login">) {
  return (
    <div className="flex flex-1 flex-wrap">
      <section className="flex flex-[1_1_520px] flex-col justify-between gap-4 bg-[#0b2b28] p-6 text-white max-md:items-center max-md:pb-12 max-md:text-center md:gap-8 md:p-12">
        <p>
          <Marca />
        </p>
        <Ilustracao />
        <div>
          <p className="mb-3 text-2xl font-bold leading-tight md:text-4xl tracking-tight">A recepção do hotel, sem papel.</p>
          <p className="text-lg text-[#b9d6d0]">Quartos, reservas e pagamentos em um só lugar.</p>
        </div>
      </section>
      <main className="flex flex-[1_1_440px] items-center justify-center px-6 py-12 max-md:relative max-md:-mt-7 max-md:rounded-t-[28px] max-md:bg-white max-md:pt-7">
        <div className="flex w-full max-w-sm flex-col gap-5">
          <div>
            <h1 className="mb-2 text-3xl font-bold tracking-tight">Bem-vindo de volta</h1>
            <p className="text-[#4c5a55]">Entre com o hotel, o seu nome e a sua senha.</p>
          </div>
          <Suspense fallback={<Formulario />}>
            <ComHotel searchParams={searchParams} />
          </Suspense>
          <p>
            Hotel novo?{" "}
            <Link href="/cadastro" className="font-semibold text-[#0f766e] underline">
              Criar cadastro
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

// o link enviado aos funcionários já traz o hotel preenchido
async function ComHotel({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { hotel } = await searchParams;
  return <Formulario hotel={typeof hotel === "string" ? hotel.slice(0, 100) : ""} />;
}
