import { test } from "node:test";
import assert from "node:assert/strict";
import { conferirSenha, gerarHash } from "../src/lib/senha.ts";

test("confere só a senha certa", async () => {
  const hash = await gerarHash("segredo-de-teste");
  assert.equal(await conferirSenha("segredo-de-teste", hash), true);
  assert.equal(await conferirSenha("outra-senha", hash), false);
});

test("mesma senha gera hashes diferentes e nunca guarda o texto", async () => {
  const [a, b] = await Promise.all([gerarHash("segredo-de-teste"), gerarHash("segredo-de-teste")]);
  assert.notEqual(a, b);
  assert.ok(!a.includes("segredo"));
});

test("hash malformado não autentica", async () => {
  assert.equal(await conferirSenha("x", "lixo"), false);
});
