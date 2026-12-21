import { test } from "node:test";
import assert from "node:assert/strict";
import { validarReserva } from "../src/lib/reserva.ts";

const hoje = "2026-12-21";
const base = { nome: " Ana  Lima ", telefone: "(11) 91234-5678", quarto: "3", entrada: hoje, saida: "2026-12-23", forma: "pix", pago: false };

test("normaliza nome e telefone e conta as noites", () => {
  const r = validarReserva(base, hoje);
  assert.deepEqual(r, { nome: "Ana Lima", telefone: "11912345678", quartoId: 3, entrada: hoje, saida: "2026-12-23", noites: 2, forma: "pix", pago: false });
});

test("recusa dados inválidos", () => {
  const casos = {
    nome: "  ", telefone: "123", quarto: "", entrada: "2026-12-20", saida: hoje, forma: "cheque",
  };
  for (const [campo, valor] of Object.entries(casos)) assert.ok("erro" in validarReserva({ ...base, [campo]: valor }, hoje), campo);
  assert.ok("erro" in validarReserva({ ...base, saida: "2027-02-30" }, hoje), "data inexistente");
  assert.ok("erro" in validarReserva({ ...base, saida: "2028-12-23" }, hoje), "estadia longa demais");
});
