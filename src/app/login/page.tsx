import { Marca } from "../marca";
import { Formulario } from "./formulario";
import { Ilustracao } from "./ilustracao";

export default function Login() {
  return (
    <div className="flex flex-1 flex-wrap">
      <section className="flex flex-[1_1_520px] flex-col justify-between gap-8 bg-[#0b2b28] p-12 text-white">
        <p>
          <Marca />
        </p>
        <Ilustracao />
        <div>
          <p className="mb-3 text-4xl font-bold leading-tight tracking-tight">A recepção do hotel, sem papel.</p>
          <p className="text-lg text-[#b9d6d0]">Quartos, reservas e pagamentos em um só lugar.</p>
        </div>
      </section>
      <main className="flex flex-[1_1_440px] items-center justify-center px-6 py-12">
        <div className="flex w-full max-w-sm flex-col gap-5">
          <div>
            <h1 className="mb-2 text-3xl font-bold tracking-tight">Bem-vindo de volta</h1>
            <p className="text-[#4c5a55]">Entre com seu usuário de funcionário.</p>
          </div>
          <Formulario />
        </div>
      </main>
    </div>
  );
}
