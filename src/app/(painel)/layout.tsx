import { Suspense } from "react";
import { exigirFuncionario } from "@/lib/sessao";
import { sair } from "../login/actions";
import { Marca } from "../marca";
import { BarraCelular, Menu } from "./menu";

async function MenuDoFuncionario() {
  const { super_admin } = await exigirFuncionario();
  return <Menu superAdmin={super_admin} />;
}

async function BarraDoFuncionario() {
  const { super_admin } = await exigirFuncionario();
  return <BarraCelular superAdmin={super_admin} />;
}

export default function Painel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <nav className="hidden w-62 shrink-0 flex-col gap-1.5 border-r border-[#e5ebea] bg-white px-4 py-6 md:flex">
        <p className="px-2 pb-4">
          <Marca />
        </p>
        {/* o menu depende do endereço e de quem está logado, que só existem na hora do pedido */}
        <Suspense>
          <MenuDoFuncionario />
        </Suspense>
        <form action={sair}>
          <button className="w-full cursor-pointer rounded-xl px-3.5 py-3 text-left font-medium text-[#44534f]">Sair</button>
        </form>
      </nav>
      <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 pb-28 md:gap-6 md:p-8">{children}</main>
      <Suspense>
        <BarraDoFuncionario />
      </Suspense>
    </div>
  );
}
