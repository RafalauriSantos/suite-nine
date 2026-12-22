"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const itens = [
  ["/quartos", "Quartos", "M3 18v-8m0 5h18v3m0-3v-2a3 3 0 0 0-3-3h-7v5M8 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0"],
  ["/reservas/nova", "Nova reserva", "M12 5v14M5 12h14"],
  ["/reservas", "Histórico", "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2"],
  ["/funcionarios", "Funcionários", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"],
  ["/quartos/cadastro", "Cadastro de quartos", "M4 7h16M4 12h16M4 17h10"],
];

export function Menu({ superAdmin }: { superAdmin: boolean }) {
  const atual = usePathname();
  // esconder é só conforto: quem barra de verdade é o servidor
  return itens.filter(([href]) => superAdmin || href !== "/funcionarios").map(([href, nome, icone]) => (
    <Link
      key={href}
      href={href}
      aria-current={atual === href ? "page" : undefined}
      className="flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-3 font-medium text-[#44534f] aria-[current]:bg-[#e2f3f0] aria-[current]:font-bold aria-[current]:text-[#0b5d56]"
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={icone} />
      </svg>
      {nome}
    </Link>
  ));
}
