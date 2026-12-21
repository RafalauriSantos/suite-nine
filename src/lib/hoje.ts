// shortcut: fuso fixo (o mesmo do banco); vira coluna em hoteis quando houver hotel em outro fuso
export const hoje = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
