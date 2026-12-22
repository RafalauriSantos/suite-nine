import { test } from "node:test";
import assert from "node:assert/strict";
import { aDevolver, noPeriodo, situacao, validarReserva } from "../src/lib/reserva.ts";

const hoje = "2026-12-21";
const base = { nome: " Ana  Lima ", telefone: "(11) 91234-5678", quarto: "3", entrada: hoje, saida: "2026-12-23", forma: "pix", pago: false, horaEntrada: "14:00", horaSaida: "12:00" };

test("normaliza nome e telefone e conta as noites", () => {
  const r = validarReserva(base, hoje);
  assert.deepEqual(r, { nome: "Ana Lima", telefone: "11912345678", quartoId: 3, entrada: hoje, saida: "2026-12-23", noites: 2, forma: "pix", pago: false, horaEntrada: "14:00", horaSaida: "12:00" });
});

test("recusa dados inválidos", () => {
  const casos = {
    nome: "  ", telefone: "123", quarto: "", entrada: "2026-12-20", saida: hoje, forma: "cheque", horaEntrada: "25:00", horaSaida: "",
  };
  for (const [campo, valor] of Object.entries(casos)) assert.ok("erro" in validarReserva({ ...base, [campo]: valor }, hoje), campo);
  assert.ok("erro" in validarReserva({ ...base, saida: "2027-02-30" }, hoje), "data inexistente");
  assert.ok("erro" in validarReserva({ ...base, saida: "2028-12-23" }, hoje), "estadia longa demais");
});

const reserva = { entrada: hoje, saida: "2026-12-23", checkin_em: null, checkout_em: null, cancelada_em: null, diaria_centavos: 100, valor_pago_centavos: null };

test("situação segue o que já aconteceu com a reserva", () => {
  assert.equal(situacao(reserva), "Aguardando check-in");
  assert.equal(situacao({ ...reserva, checkin_em: "x" }), "Hospedado");
  assert.equal(situacao({ ...reserva, checkin_em: "x", checkout_em: "x" }), "Encerrada");
  assert.equal(situacao({ ...reserva, cancelada_em: "x" }), "Cancelada");
});

test("check-in só dentro do período da reserva", () => {
  assert.equal(noPeriodo(reserva, hoje), true);
  assert.equal(noPeriodo(reserva, "2026-12-20"), false);
  assert.equal(noPeriodo(reserva, "2026-12-23"), false);
});

test("devolve só o que foi pago além das noites usadas", () => {
  const encerrada = { ...reserva, saida: "2026-12-22", checkin_em: "x", checkout_em: "x", valor_pago_centavos: 200 };
  assert.equal(aDevolver(encerrada), 100);
  assert.equal(aDevolver({ ...encerrada, valor_pago_centavos: 100 }), 0);
  assert.equal(aDevolver({ ...encerrada, checkout_em: null }), 0);
  assert.equal(aDevolver({ ...reserva, cancelada_em: "x", valor_pago_centavos: 200 }), 200);
});
