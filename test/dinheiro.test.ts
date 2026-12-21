import { test } from "node:test";
import assert from "node:assert/strict";
import { paraCentavos, paraReais } from "../src/lib/dinheiro.ts";

test("aceita os jeitos comuns de digitar um valor", () => {
  assert.equal(paraCentavos("120"), 12000);
  assert.equal(paraCentavos("120,5"), 12050);
  assert.equal(paraCentavos(" 1.200,00 "), 120000);
});

test("recusa o que não é um valor positivo", () => {
  for (const texto of ["", "0", "-10", "abc", "12,345", "120.50", "1.00", "9999999"]) assert.equal(paraCentavos(texto), null, texto);
});

test("formata centavos", () => {
  assert.equal(paraReais(120000), "1.200,00");
});
