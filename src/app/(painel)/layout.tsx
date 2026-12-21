import { Suspense } from "react";
import { sair } from "../login/actions";
import { Marca } from "../marca";
import { Menu } from "./menu";

export default function Painel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-wrap">
      <nav className="flex flex-[1_0_248px] flex-col gap-1.5 border-r border-[#e5ebea] bg-white px-4 py-6">
        <p className="px-2 pb-5">
          <Marca />
        </p>
        {/* o menu lê o endereço, que só existe na hora do pedido nas páginas com id */}
        <Suspense>
          <Menu />
        </Suspense>
        <form action={sair}>
          <button className="w-full cursor-pointer rounded-xl px-3.5 py-3 text-left font-medium text-[#44534f]">Sair</button>
        </form>
      </nav>
      <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-6 p-8">{children}</main>
    </div>
  );
}
