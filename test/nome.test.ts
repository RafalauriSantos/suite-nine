import { test } from "node:test";
import assert from "node:assert/strict";
import { chaveDoNome } from "../src/lib/nome.ts";

test("o mesmo nome digitado de jeitos diferentes dá a mesma chave", () => {
  assert.equal(chaveDoNome("  José   da Silva "), "jose da silva");
  assert.equal(chaveDoNome("JOSE DA SILVA"), "jose da silva");
});
