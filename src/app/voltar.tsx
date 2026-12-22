import Link from "next/link";

/** Botão de voltar, só no celular (no computador o menu lateral já resolve). */
export function Voltar({ para }: { para: string }) {
  return (
    <Link href={para} aria-label="Voltar" className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white md:hidden">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </Link>
  );
}
