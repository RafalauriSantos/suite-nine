"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONES = {
  quartos: "M3 18v-8m0 5h18v3m0-3v-2a3 3 0 0 0-3-3h-7v5M8 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  nova: "M12 5v14M5 12h14",
  historico: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2",
  equipe: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  ajustes: "M4 7h16M4 12h16M4 17h10",
};

const Icone = ({ d, tamanho = 20 }: { d: string; tamanho?: number }) => (
  <svg aria-hidden="true" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const itens = [
  ["/quartos", "Quartos", ICONES.quartos],
  ["/reservas/nova", "Nova reserva", ICONES.nova],
  ["/reservas", "Histórico", ICONES.historico],
  ["/funcionarios", "Funcionários", ICONES.equipe],
  ["/quartos/cadastro", "Cadastro de quartos", ICONES.ajustes],
];

/** Menu lateral, no computador. */
export function Menu({ superAdmin }: { superAdmin: boolean }) {
  const atual = usePathname();
  // esconder é só conforto: quem barra de verdade é o servidor
  return itens.filter(([href]) => superAdmin || href !== "/funcionarios").map(([href, nome, icone]) => (
    <Link
      key={href}
      href={href}
      aria-current={atual === href ? "page" : undefined}
      className="flex items-center gap-3 rounded-xl px-3.5 py-3 font-medium text-[#44534f] aria-[current]:bg-[#e2f3f0] aria-[current]:font-bold aria-[current]:text-[#0b5d56]"
    >
      <Icone d={icone} />
      {nome}
    </Link>
  ));
}

function Aba({ href, nome, icone, atual }: { href: string; nome: string; icone: string; atual: string }) {
  return (
    <Link
      href={href}
      aria-current={atual === href ? "page" : undefined}
      className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#5b6b66] aria-[current]:text-[#0f766e]"
    >
      <Icone d={icone} tamanho={22} />
      {nome}
    </Link>
  );
}

/** Barra de baixo, no celular. Some nas telas que têm botões próprios no rodapé. */
export function BarraCelular({ superAdmin }: { superAdmin: boolean }) {
  const atual = usePathname();
  if (atual.startsWith("/reservas/")) return null;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 flex items-center border-t border-[#e5ebea] bg-white px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 md:hidden">
      <Aba href="/quartos" nome="Quartos" icone={ICONES.quartos} atual={atual} />
      <Aba href="/reservas" nome="Reservas" icone={ICONES.historico} atual={atual} />
      <Link href="/reservas/nova" aria-label="Nova reserva" className="-mt-8 mx-2 flex size-15 shrink-0 items-center justify-center rounded-full bg-[#0f766e] text-white shadow-lg">
        <Icone d={ICONES.nova} tamanho={28} />
      </Link>
      {superAdmin && <Aba href="/funcionarios" nome="Equipe" icone={ICONES.equipe} atual={atual} />}
      <Aba href="/quartos/cadastro" nome="Ajustes" icone={ICONES.ajustes} atual={atual} />
    </nav>
  );
}
