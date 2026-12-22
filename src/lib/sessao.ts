import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "./db";

const COOKIE = "sessao";
const HORAS = 12; // um turno de recepção

// o banco guarda só o hash: quem ler a tabela não consegue usar a sessão
const hashDo = (token: string) => createHash("sha256").update(token).digest("hex");

export async function criarSessao(funcionarioId: number) {
  const token = randomBytes(32).toString("base64url");
  const expira = new Date(Date.now() + HORAS * 60 * 60 * 1000);
  await sql`delete from sessoes where expira_em < now()`;
  await sql`insert into sessoes (token_hash, funcionario_id, expira_em)
            values (${hashDo(token)}, ${funcionarioId}, ${expira.toISOString()})`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expira,
    path: "/",
  });
}

/** Toda página e ação protegida começa por aqui: devolve quem está logado ou manda para o login. */
export async function exigirFuncionario() {
  const token = (await cookies()).get(COOKIE)?.value;
  const [funcionario] = token
    ? await sql`select f.id, f.nome, f.hotel_id, f.super_admin, h.nome as hotel
                from sessoes s
                join funcionarios f on f.id = s.funcionario_id
                join hoteis h on h.id = f.hotel_id
                where s.token_hash = ${hashDo(token)} and s.expira_em > now() and f.ativo`
    : [];
  if (!funcionario) redirect("/login");
  return funcionario as { id: number; nome: string; hotel_id: number; hotel: string; super_admin: boolean };
}

/** Telas e ações que só o super admin usa. Quem não for volta para os quartos. */
export async function exigirSuperAdmin() {
  const funcionario = await exigirFuncionario();
  if (!funcionario.super_admin) redirect("/quartos");
  return funcionario;
}

export async function encerrarSessao() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE)?.value;
  if (token) await sql`delete from sessoes where token_hash = ${hashDo(token)}`;
  cookieStore.delete(COOKIE);
}
