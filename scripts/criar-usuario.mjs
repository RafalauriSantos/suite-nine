// Cadastra um funcionário. O hotel é criado se ainda não existir.
// Uso: npm run criar-usuario -- "Nome do hotel" "Nome do funcionário" usuario
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { neon } from "@neondatabase/serverless";
import { gerarHash } from "../src/lib/senha.ts";

const [hotel, nome, usuario] = process.argv.slice(2);
if (!hotel || !nome || !usuario) {
  console.error('Uso: npm run criar-usuario -- "Nome do hotel" "Nome do funcionário" usuario');
  process.exit(1);
}

// a senha é digitada sem aparecer na tela (ou vem de SENHA, para testes)
async function perguntarSenha() {
  if (process.env.SENHA) return process.env.SENHA;
  process.stdout.write("Senha (mínimo 8 caracteres): ");
  const mudo = new Writable({ write: (_parte, _enc, fim) => fim() });
  const leitor = createInterface({ input: process.stdin, output: mudo, terminal: true });
  const senha = await new Promise((resolve) => leitor.question("", resolve));
  leitor.close();
  process.stdout.write("\n");
  return senha;
}

const senha = await perguntarSenha();
if (senha.length < 8) {
  console.error("A senha precisa ter pelo menos 8 caracteres.");
  process.exit(1);
}

if (!process.env.ADMIN_DATABASE_URL) {
  console.error("Defina ADMIN_DATABASE_URL (conexão de administrador, no painel do Neon). Nunca a use no app.");
  process.exit(1);
}
const sql = neon(process.env.ADMIN_DATABASE_URL);
let [registro] = await sql`select id from hoteis where nome = ${hotel}`;
registro ??= (await sql`insert into hoteis (nome) values (${hotel}) returning id`)[0];
await sql`insert into funcionarios (nome, usuario, senha_hash, hotel_id)
          values (${nome}, ${usuario.trim().toLowerCase()}, ${await gerarHash(senha)}, ${registro.id})`;
console.log(`Usuário ${usuario} criado no hotel ${hotel}.`);
