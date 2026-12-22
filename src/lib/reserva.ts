export const FORMAS = [
  ["pix", "Pix"],
  ["cartao", "Cartão"],
  ["dinheiro", "Dinheiro"],
] as const;

/** Número de noites entre duas datas AAAA-MM-DD; NaN se alguma não existir no calendário. */
export function contarNoites(entrada: string, saida: string) {
  const dia = (texto: string) => {
    const data = new Date(`${texto}T00:00:00Z`);
    return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(texto) ? data.getTime() : NaN;
  };
  return (dia(saida) - dia(entrada)) / 86_400_000;
}

type Campos = { nome: string; telefone: string; quarto: string; entrada: string; saida: string; forma: string; pago: boolean; horaEntrada: string; horaSaida: string };

export const horaValida = (texto: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(texto);

export function validarReserva(campos: Campos, hoje: string) {
  const nome = campos.nome.trim().replace(/\s+/g, " ");
  // só dígitos, para o mesmo cliente não virar dois por causa de parênteses ou traço
  const telefone = campos.telefone.replace(/\D/g, "");
  const quartoId = Number(campos.quarto);
  const { entrada, saida, forma, pago, horaEntrada, horaSaida } = campos;
  const noites = contarNoites(entrada, saida);

  if (!nome || nome.length > 100) return { erro: "Informe o nome do cliente." };
  if (telefone.length < 8 || telefone.length > 13) return { erro: "Informe o telefone com DDD." };
  if (!Number.isInteger(quartoId) || quartoId < 1) return { erro: "Escolha um quarto." };
  if (!(noites >= 1)) return { erro: "A saída precisa ser depois da entrada." };
  if (entrada < hoje) return { erro: "A entrada não pode ser antes de hoje." };
  if (noites > 365) return { erro: "A estadia máxima é de 365 diárias." };
  if (!FORMAS.some(([valor]) => valor === forma)) return { erro: "Escolha a forma de pagamento." };
  if (!horaValida(horaEntrada) || !horaValida(horaSaida)) return { erro: "Informe os horários de entrada e saída." };
  return { nome, telefone, quartoId, entrada, saida, noites, forma, pago, horaEntrada, horaSaida };
}

/** Datas em AAAA-MM-DD; os carimbos só importam por existirem ou não. */
export type Andamento = {
  entrada: string;
  saida: string;
  checkin_em: string | null;
  checkout_em: string | null;
  cancelada_em: string | null;
  diaria_centavos: number;
  valor_pago_centavos: number | null;
};

export function situacao(r: Andamento) {
  if (r.cancelada_em) return "Cancelada";
  if (r.checkout_em) return "Encerrada";
  return r.checkin_em ? "Hospedado" : "Aguardando check-in";
}

export const noPeriodo = (r: Andamento, hoje: string) => r.entrada <= hoje && hoje < r.saida;

/** Saída antecipada devolve as noites não usadas; reserva cancelada devolve tudo o que foi pago. */
export function aDevolver(r: Andamento) {
  const pago = r.valor_pago_centavos ?? 0;
  if (r.cancelada_em) return pago;
  if (!r.checkout_em) return 0;
  return Math.max(0, pago - r.diaria_centavos * contarNoites(r.entrada, r.saida));
}
