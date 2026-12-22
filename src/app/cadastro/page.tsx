import Link from "next/link";
import { Marca } from "../marca";
import { Formulario } from "./formulario";

export default function Cadastro() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-sm flex-col gap-5">
        <Link href="/">
          <Marca />
        </Link>
        <div>
          <h1 className="mb-2 text-3xl font-bold tracking-tight">Cadastrar hotel</h1>
          <p className="text-[#4c5a55]">Você será o super admin e poderá cadastrar os funcionários.</p>
        </div>
        <Formulario />
        <p>
          Seu hotel já tem cadastro?{" "}
          <Link href="/login" className="font-semibold text-[#0f766e] underline">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
