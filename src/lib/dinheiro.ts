const FORMATO = /^(\d{1,6}|\d{1,3}(\.\d{3})?)(,\d{1,2})?$/;

/** "1.200,50" → 120050. Devolve null para o que não for um valor positivo. */
export function paraCentavos(texto: string) {
  const limpo = texto.trim();
  if (!FORMATO.test(limpo)) return null;
  const centavos = Math.round(Number(limpo.replaceAll(".", "").replace(",", ".")) * 100);
  return centavos > 0 ? centavos : null;
}

export const paraReais = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
