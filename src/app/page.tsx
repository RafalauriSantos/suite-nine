import Link from "next/link";
import { Ilustracao } from "./login/ilustracao";
import { Marca } from "./marca";

const vantagens = [
  ["Quartos à vista", "Livre, ocupado ou em limpeza: a situação de cada quarto em uma tela."],
  ["Sem reserva em dobro", "O sistema não deixa reservar o mesmo quarto em datas que se cruzam."],
  ["Pagamento registrado", "Pago ou pendente, em Pix, cartão ou dinheiro. Ninguém sai sem o pagamento registrado."],
  ["Quem atendeu", "Cada reserva guarda o funcionário e a hora do atendimento."],
  ["Histórico fácil", "Busca por cliente ou por data, sem folhear papel."],
  ["Acesso por funcionário", "Cada um entra com o seu próprio usuário e senha."],
];

export default function Apresentacao() {
  return (
    <>
      <div className="bg-[#0b2b28] px-6 pb-16 pt-7 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-12">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <Marca />
            <div className="flex flex-wrap gap-3">
              <Link href="/login" className="rounded-xl border border-[#7fb5ac] px-5 py-3 font-semibold">
                Entrar
              </Link>
              <Link href="/cadastro" className="rounded-xl bg-white px-5 py-3 font-semibold text-[#0b2b28]">
                Cadastrar hotel
              </Link>
            </div>
          </header>
          <div className="flex flex-wrap items-center gap-12">
            <div className="flex flex-[1_1_420px] flex-col items-start gap-6">
              <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Reservas e pagamentos do hotel, sem papel</h1>
              <p className="text-lg text-[#b9d6d0]">A recepção vê na hora quais quartos estão livres, quem já pagou e quem atendeu cada cliente.</p>
              <Link href="/login" className="rounded-xl bg-[#f2c265] px-7 py-4 font-bold text-[#0b2b28]">
                Conhecer o sistema
              </Link>
            </div>
            <div className="flex flex-[1_1_380px] justify-center">
              <Ilustracao />
            </div>
          </div>
        </div>
      </div>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-7 px-6 py-14">
        <h2 className="text-3xl font-bold tracking-tight">O que muda na recepção</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {vantagens.map(([titulo, texto]) => (
            <article key={titulo} className="rounded-2xl border border-[#e5ebea] bg-white p-7 shadow-sm">
              <h3 className="mb-2.5 text-lg font-bold">{titulo}</h3>
              <p className="text-[#4c5a55]">{texto}</p>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
