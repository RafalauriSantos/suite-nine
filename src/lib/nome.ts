/** O login é pelo nome: maiúscula, acento e espaço a mais não podem impedir a entrada. */
export const chaveDoNome = (nome: string) =>
  nome.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim().replace(/\s+/g, " ");
