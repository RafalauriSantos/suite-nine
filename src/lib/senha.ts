import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derivar = promisify(scrypt) as (senha: string, sal: Buffer, tamanho: number) => Promise<Buffer>;

export async function gerarHash(senha: string) {
  const sal = randomBytes(16);
  const chave = await derivar(senha, sal, 64);
  return `${sal.toString("base64")}:${chave.toString("base64")}`;
}

export async function conferirSenha(senha: string, hash: string) {
  const [sal, chave] = hash.split(":").map((parte) => Buffer.from(parte, "base64"));
  if (!sal?.length || chave?.length !== 64) return false;
  return timingSafeEqual(await derivar(senha, sal, 64), chave);
}
