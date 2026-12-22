import { Suspense } from "react";
import { exigirFuncionario } from "@/lib/sessao";
import { sair } from "../login/actions";
import { Marca } from "../marca";
import { Menu } from "./menu";

async function MenuDoFuncionario() {
  const { super_admin } = await exigirFuncionario();
  return <Menu superAdmin={super_admin} />;
}

export default function Painel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      {/* no celular o menu vira uma faixa no topo, que rola para o lado */}
      <nav className="flex flex-col gap-2 border-b border-[#e5ebea] bg-white px-4 py-3 md:w-62 md:shrink-0 md:border-b-0 md:border-r md:py-6">
        <p className="px-2 md:pb-4">
          <Marca />
        </p>
        <div className="flex gap-1.5 overflow-x-auto md:flex-col">
          {/* o menu depende do endereço e de quem está logado, que só existem na hora do pedido */}
          <Suspense>
            <MenuDoFuncionario />
          </Suspense>
          <form action={sair} className="shrink-0">
            <button className="min-h-11 w-full cursor-pointer whitespace-nowrap rounded-xl px-3.5 py-3 text-left font-medium text-[#44534f]">Sair</button>
          </form>
        </div>
      </nav>
      <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-8">{children}</main>
    </div>
  );
}
